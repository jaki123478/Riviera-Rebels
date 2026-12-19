using System;
using System.IO;
using System.Collections.Generic;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Globalization;
using System.Text.RegularExpressions;

// Only numeric car states cross the LAN. The browser endpoint is loopback-only.
sealed class Lobby : IDisposable {
 const int Port = 38767;
 static readonly Encoding ASCII = Encoding.ASCII;
 readonly object gate = new object();
 readonly Semaphore limit = new Semaphore(132,132);
 readonly string[] states = new string[100];
 readonly string[] keys = new string[100];
 readonly DateTime[] seen = new DateTime[100];
 readonly string page = "/" + Guid.NewGuid().ToString("N") + "/";
 readonly string identity = Guid.NewGuid().ToString("N");
 readonly byte[] game;
 readonly string code;
 readonly int port;
 readonly IPAddress address;
 readonly TcpListener local;
 readonly TcpListener remote;
 volatile bool disposed;
 public string Link {get;private set;}
 public string Invite {get;private set;}
#if QA
 public int TestPort {get{return port;}}
#endif
 public static bool Private(IPAddress ip) {
   byte[] b=ip.GetAddressBytes();
   return b.Length==4 && (b[0]==10 || b[0]==172 && b[1]>=16 && b[1]<=31 || b[0]==192 && b[1]==168);
 }
 public Lobby(byte[] gameData, IPAddress ip, string pin, int testPort) {
   game=gameData;address=ip;
   if(testPort<0&&!Private(ip))throw new Exception("Seleziona un indirizzo IPv4 della rete privata.");
   port=testPort<0?Port:testPort;
   if(pin==null){
     code=Guid.NewGuid().ToString("N").Substring(0,12);
     remote=new TcpListener(ip,port);
     remote.Start(128);
     port=((IPEndPoint)remote.LocalEndpoint).Port;
     Invite=ip.ToString()+"/"+code;
     Start(remote,false);
   } else {
     if(!Regex.IsMatch(pin,"^[a-f0-9]{12}$"))throw new Exception("Codice stanza non valido.");
     code=pin;
     if(Exchange("hello")!="OK")throw new Exception("Codice non valido o stanza chiusa.");
   }
   local=new TcpListener(IPAddress.Loopback,testPort<0?38768:0);
   try{local.Start(8);}catch(SocketException){
      if(remote!=null)remote.Stop();
      throw new IOException("Chiudi la vecchia stanza prima di aprirne un'altra.");
   }
   Link="http://127.0.0.1:"+((IPEndPoint)local.LocalEndpoint).Port+page;
   Start(local,true);
 }
 void Start(TcpListener server,bool browser){
   Thread thread=new Thread(new ThreadStart(delegate {
    while(!disposed){
      try{
        TcpClient c=server.AcceptTcpClient();
        if(!limit.WaitOne(0)){c.Close();continue;}
        ThreadPool.QueueUserWorkItem(delegate{
          try{
            using(c){
              c.ReceiveTimeout=2000;c.SendTimeout=2000;c.NoDelay=true;
              NetworkStream stream=c.GetStream();
              if(browser)Serve(stream);
              else{
                IPAddress from=((IPEndPoint)c.Client.RemoteEndPoint).Address;
                if((Private(from)||IPAddress.IsLoopback(from))&&address.AddressFamily==AddressFamily.InterNetwork){
                  string line=ReadLine(stream,384);
                  if(line.StartsWith(code+" ",StringComparison.Ordinal)){
                     string answer=Room(line.Substring(code.Length+1));
                     Write(stream,answer+"\n");
                  }
                }
              }
            }
          }catch(IOException){}catch(SocketException){}catch(ObjectDisposedException){}catch(InvalidDataException){}
          finally{limit.Release();}
        });
      }catch(SocketException){break;}catch(ObjectDisposedException){break;}
    }
   }));
   thread.IsBackground=true;thread.Start();
 }
 static string ReadLine(NetworkStream stream,int max){
   StringBuilder b=new StringBuilder();
   for(int i=0;i<max;i++){
     int ch=stream.ReadByte();
     if(ch<0)throw new EndOfStreamException();
     if(ch==10)return b.ToString();
     if(ch!=13)b.Append((char)ch);
   }
   throw new InvalidDataException();
 }
 static void Write(NetworkStream s,string v){
   byte[] b=ASCII.GetBytes(v);s.Write(b,0,b.Length);
 }
 string Exchange(string state){
   string line=identity+" "+state;
   if(remote!=null)return Room(line);
   using(TcpClient c=new TcpClient()){
     IAsyncResult pending=c.BeginConnect(address,port,null,null);
     using(WaitHandle h=pending.AsyncWaitHandle){
       if(!h.WaitOne(1800))throw new IOException("Host non raggiungibile. Controlla rete e stanza.");
       c.EndConnect(pending);
     }
     c.NoDelay=true;c.ReceiveTimeout=1600;c.SendTimeout=1600;
     NetworkStream s=c.GetStream();Write(s,code+" "+line+"\n");
     return ReadLine(s,24000);
   }
 }
 string Room(string request){
    if(request.Length<34||request[32]!=' ')return "ERR";
    string key=request.Substring(0,32),data=request.Substring(33);
    if(!Regex.IsMatch(key,"^[0-9a-f]{32}$"))return "ERR";
    if(data=="hello")return "OK";
    lock(gate){
      var now=DateTime.UtcNow;
      for(int i=0;i<100;i++)if((now-seen[i]).TotalSeconds>5){keys[i]=null;states[i]=null;}
      int me=Array.IndexOf(keys,key);
      if(data=="leave"){
        if(me>=0){keys[me]=null;states[me]=null;}
        return "OK";
      }
      string[] values=data.Split(',');
      double[] lo={-900,-780,-7,-13,-1,0,0,0,0,0,0,-900,-780,-7,0,0},hi={20,650,7,90,1,1,1,1,5,12,1,20,650,7,10,3};
      if(values.Length!=lo.Length)return "ERR";
      for(int i=0;i<values.Length;i++){
         double a;
         if(!Regex.IsMatch(values[i],"^-?[0-9]{1,4}([.][0-9]{1,5})?$")||
            !Double.TryParse(values[i],NumberStyles.Float,CultureInfo.InvariantCulture,out a)
            ||a<lo[i]||a>hi[i]||i>=5&&i<=10&&a!=Math.Floor(a))return "ERR";
      }
      if(me<0)me=Array.IndexOf(keys,null);
      if(me<0)return "FULL";
      keys[me]=key;seen[me]=now;states[me]=data;
      StringBuilder reply=new StringBuilder(me.ToString());
      for(int i=0;i<100;i++)if(i!=me&&states[i]!=null)reply.Append("|").Append(i).Append(",").Append(states[i]);
      return reply.ToString();
    }
 }
 void Serve(NetworkStream s){
    string line=ReadLine(s,240),host="",origin="";int n=0;
    for(int i=0;i<52;i++){
       string v=ReadLine(s,4096);if(v.Length==0)break;
       int sep=v.IndexOf(':');if(sep<0)return;
       string k=v.Substring(0,sep).ToLowerInvariant(),value=v.Substring(sep+1).Trim();
       if(k=="host")host=value;
       if(k=="origin")origin=value;
       if(k=="content-length"&&!Int32.TryParse(value,out n))return;
    }
    if(host!=new Uri(Link).Authority)return;
    byte[] body;string type="text/plain";
    if(line=="GET "+page+" HTTP/1.1"){
       type="text/html; charset=utf-8";body=game;
    }else if(line=="POST "+page+"sync HTTP/1.1"&&n>0&&n<=180&&origin=="http://"+host){
       byte[] raw=new byte[n];int got=0;
       while(got<n){int k=s.Read(raw,got,n-got);if(k<=0)return;got+=k;}
       string data=ASCII.GetString(raw);
       if(data.IndexOfAny(new char[]{'\r','\n'})>=0)return;
       string answer;
       try{answer=Exchange(data);}catch(IOException){answer="DOWN";}catch(SocketException){answer="DOWN";}
       body=ASCII.GetBytes(answer);
    }else{
       Write(s,"HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n");return;
    }
    Write(s,"HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Type: "+type+"\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nReferrer-Policy: no-referrer\r\nContent-Length: "+body.Length+"\r\n\r\n");
    s.Write(body,0,body.Length);
 }
 public void Dispose(){
   disposed=true;
   if(local!=null)local.Stop();
   if(remote!=null)remote.Stop();
 }
}
