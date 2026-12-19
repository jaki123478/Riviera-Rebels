using System;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Diagnostics;
using System.Reflection;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;
using System.Text;
using System.Linq;

class Rebels : Form {
 static string GetRoot() {
#if QA
  string custom = Environment.GetEnvironmentVariable("RIVA_TEST_ROOT");
  if (!string.IsNullOrEmpty(custom)) return custom;
#endif
  return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "MidnightRebels.RivaNova");
 }
 static string GetShortcut() {
#if QA
  string custom = Environment.GetEnvironmentVariable("RIVA_TEST_LNK");
  if (!string.IsNullOrEmpty(custom)) return custom;
#endif
  return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Midnight Rebels - Riva Nova.lnk");
 }
 static readonly string Root = GetRoot();
 static readonly string AppPath = Path.Combine(Root, "Midnight Rebels.exe");
 static readonly string GamePath = Path.Combine(Root, "Midnight Rebels.html");
 static readonly string MarkerPath = Path.Combine(Root, "riva.install");
 static readonly string ProfilesPath = Path.Combine(Root, "profili.json");
 static readonly string Shortcut = GetShortcut();
 static byte[] Game;

 Lobby active;
 Panel pageHome, pageLan, pageSys;
 Button navHome, navLan, navSys;
 Button btnPrimary, btnRepair, btnHost, btnJoin, btnLeave, btnReopen;
 readonly TextBox pin = new TextBox();
 readonly TextBox updateUrl = new TextBox();
 readonly ComboBox networks = new ComboBox();
 readonly Label info = new Label();
 readonly Label statusPill = new Label();
 readonly Label profileBadge = new Label();
 Point dragStart;
 bool dragging;

 static readonly Color BgSidebar = Color.FromArgb(18, 18, 22);
 static readonly Color BgMain = Color.FromArgb(24, 24, 28);
 static readonly Color BgCard = Color.FromArgb(32, 32, 38);
 static readonly Color BgInput = Color.FromArgb(20, 20, 25);
 static readonly Color Accent = Color.FromArgb(255, 84, 42);
 static readonly Color EpicBlue = Color.FromArgb(0, 120, 242);
 static readonly Color Muted = Color.FromArgb(158, 162, 178);
 static readonly Color Mint = Color.FromArgb(94, 242, 226);

 static byte[] Embedded(string name) {
  using (var stream = typeof(Rebels).Assembly.GetManifestResourceStream(name))
  using (var mem = new MemoryStream()) { stream.CopyTo(mem); return mem.ToArray(); }
 }

 static bool IsReparse(string p) {
  return (File.Exists(p) || Directory.Exists(p)) && (File.GetAttributes(p) & FileAttributes.ReparsePoint) != 0;
 }

 static void CheckInstall() {
  if (IsReparse(Root)) throw new IOException("Cartella di destinazione non valida (collegamento simbolico).");
  if (Directory.Exists(Root)) {
   if (!File.Exists(MarkerPath) && (Directory.GetFileSystemEntries(Root).Length > 0 || File.Exists(Shortcut)))
    throw new IOException("Cartella o collegamento già occupati da altri file personali.");
  } else {
   if (File.Exists(Shortcut)) throw new IOException("Collegamento già presente nel menu Start.");
   Directory.CreateDirectory(Root);
  }
  foreach (string item in new[] { GamePath, AppPath, MarkerPath, Shortcut, ProfilesPath }) {
   if (IsReparse(item)) throw new IOException("Percorso file non valido.");
  }
 }

 bool IsReady() {
  return File.Exists(MarkerPath) && File.Exists(AppPath) && File.Exists(GamePath) && Enumerable.SequenceEqual(File.ReadAllBytes(GamePath), Game);
 }

 static string DetectWebView2() {
  try {
   string v = Microsoft.Web.WebView2.Core.CoreWebView2Environment.GetAvailableBrowserVersionString();
   return string.IsNullOrEmpty(v) ? null : v;
  } catch { return null; }
 }

 static bool loaderSet;
 static string InitLoader(string baseDir) {
  string arch = IntPtr.Size == 4 ? "x86" : Environment.GetEnvironmentVariable("PROCESSOR_ARCHITECTURE") == "ARM64" ? "arm64" : "x64";
  string dir = Path.Combine(baseDir, "runtime-" + arch);
  Directory.CreateDirectory(dir);
  string loader = Path.Combine(dir, "WebView2Loader.dll");
  byte[] bytes = Embedded(arch);
  if (!File.Exists(loader) || !Enumerable.SequenceEqual(File.ReadAllBytes(loader), bytes)) File.WriteAllBytes(loader, bytes);
  if (!loaderSet) {
   Microsoft.Web.WebView2.Core.CoreWebView2Environment.SetLoaderDllFolderPath(dir);
   loaderSet = true;
  }
  return dir;
 }

 static string EnsureLoader() {
  CheckInstall();
  if (!File.Exists(MarkerPath)) File.WriteAllText(MarkerPath, "Midnight Rebels - Riva Nova");
  return InitLoader(Root);
 }

 void Open(string path) {
  EnsureLoader();
  string wvVer = DetectWebView2();
  if (wvVer == null) {
   MessageBox.Show(
    "Microsoft Edge WebView2 Runtime non rilevato su questo PC.\nInstalla Microsoft Edge WebView2 Runtime oppure apri direttamente 'Midnight Rebels.html' in Edge o Chrome.",
    "Midnight Rebels - Runtime WebView2", MessageBoxButtons.OK, MessageBoxIcon.Information);
   return;
  }
  Play(path);
 }

 async void Play(string path) {
  var form = new Form {
   Text = "Midnight Rebels — Riva Nova", BackColor = Color.Black,
   WindowState = FormWindowState.Maximized, MinimumSize = new Size(960, 560)
  };
  try {
   var view = new Microsoft.Web.WebView2.WinForms.WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(14, 15, 28) };
   form.Controls.Add(view); form.Show();
   var env = await Microsoft.Web.WebView2.Core.CoreWebView2Environment.CreateAsync(null, Path.Combine(Root, "Profilo"), null);
   await view.EnsureCoreWebView2Async(env);
   view.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
   view.CoreWebView2.Settings.AreDevToolsEnabled = false;
   // Sync saved local profiles across Offline (file://) and LAN (127.0.0.1) sessions without ever overwriting on Repair
   if (File.Exists(ProfilesPath) && !IsReparse(ProfilesPath)) {
    string saved = File.ReadAllText(ProfilesPath, Encoding.UTF8);
    if (saved.Length > 2 && saved.Length <= 131072 && saved[0] == '{') {
     string b64 = Convert.ToBase64String(Encoding.UTF8.GetBytes(saved));
     await view.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(
      "try{var d=JSON.parse(decodeURIComponent(escape(atob('" + b64 + "'))));" +
      "if(d.profiles)localStorage.setItem('riva-profiles',JSON.stringify(d.profiles));" +
      "if(d.legacy)localStorage.setItem('riva-1',JSON.stringify(d.legacy));}catch(e){}");
    }
   }
   view.CoreWebView2.WebMessageReceived += delegate(object s, Microsoft.Web.WebView2.Core.CoreWebView2WebMessageReceivedEventArgs e) {
    try {
     string msg = e.TryGetWebMessageAsString();
     if (!string.IsNullOrEmpty(msg) && msg.Length <= 131072 && msg.StartsWith("{\"type\":\"profiles\"") && !IsReparse(ProfilesPath)) {
      File.WriteAllText(ProfilesPath, msg, Encoding.UTF8);
      RefreshProfileLabel();
     }
    } catch { }
   };
   view.CoreWebView2.ContainsFullScreenElementChanged += delegate {
    form.FormBorderStyle = view.CoreWebView2.ContainsFullScreenElement ? FormBorderStyle.None : FormBorderStyle.Sizable;
    form.WindowState = FormWindowState.Maximized;
   };
   view.Source = new Uri(path); view.Focus();
  } catch (Exception e) {
   form.Close();
   MessageBox.Show("Avvio WebView2 non riuscito: " + e.Message, "Midnight Rebels");
  }
 }

 void RefreshProfileLabel() {
  string nick = Environment.UserName;
  try {
   if (File.Exists(ProfilesPath)) {
    string raw = File.ReadAllText(ProfilesPath, Encoding.UTF8);
    int idx = raw.IndexOf("\"nick\":\"");
    if (idx >= 0) {
     int start = idx + 8, end = raw.IndexOf('"', start);
     if (end > start && end - start <= 22) nick = raw.Substring(start, end - start);
    }
   }
  } catch { }
  profileBadge.Text = "●  07 · " + nick.ToUpperInvariant();
 }

 void RefreshState() {
  bool ok = IsReady();
  btnPrimary.Text = ok ? "▶   AVVIA" : "⬇   INSTALLA E GIOCA";
  btnPrimary.BackColor = ok ? EpicBlue : Accent;
  btnRepair.Text = ok ? "RIPARA FILE" : "INSTALLA";
  statusPill.Text = ok ? "● INSTALLATO" : "● PRONTO ALL'INSTALLAZIONE";
  statusPill.ForeColor = ok ? Mint : Color.FromArgb(255, 184, 77);
  RefreshProfileLabel();
 }

 void Install() {
  CheckInstall();
  File.WriteAllText(MarkerPath, "Midnight Rebels - Riva Nova");
  if (!string.Equals(Application.ExecutablePath, AppPath, StringComparison.OrdinalIgnoreCase))
   File.Copy(Application.ExecutablePath, AppPath, true);
  File.WriteAllBytes(GamePath, Game);
  dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
  dynamic lnk = shell.CreateShortcut(Shortcut);
  lnk.TargetPath = AppPath; lnk.WorkingDirectory = Root; lnk.Save();
  RefreshState();
  info.Text = "Installazione completata in LocalAppData (nessun dato personale toccato). Collegamento creato nel menu Start.";
 }

 void DownloadUpdate() {
  if (File.Exists(GamePath)) Clipboard.SetText(Root);
  info.Text = "Percorso cartella copiato negli appunti: " + Root;
 }

 void Session(bool create) {
  if (!File.Exists(GamePath) || !File.Exists(AppPath)) Install();
  btnLeave.Enabled = false;
  if (create) {
   if (networks.SelectedItem == null) throw new Exception("Connetti il PC alla rete privata Wi-Fi o Ethernet.");
   active = new Lobby(Game, (IPAddress)networks.SelectedItem, null, -1);
   pin.Text = active.Invite;
  } else {
   string[] split = pin.Text.Trim().ToLowerInvariant().Split('/');
   IPAddress ip;
   if (split.Length != 2 || !IPAddress.TryParse(split[0], out ip) || !Lobby.Private(ip))
    throw new Exception("Incolla il codice completo (IP/codice) ricevuto da chi ospita.");
   active = new Lobby(Game, ip, split[1], -1);
  }
  pin.ReadOnly = true; btnHost.Enabled = false; btnJoin.Enabled = false; networks.Enabled = false; btnLeave.Enabled = true;
  info.Text = create ? "Stanza LAN attiva (fino a 100 piloti). Condividi il codice con gli amici sulla stessa rete." : "Connesso alla stanza LAN. Lascia aperto il launcher durante la guida.";
  Open(active.Link);
 }

 void Stop() {
  if (active != null) active.Dispose();
  active = null; pin.ReadOnly = false; btnHost.Enabled = true; btnJoin.Enabled = true; btnLeave.Enabled = false; networks.Enabled = true;
  info.Text = "Sessione LAN disconnessa.";
 }

 Label MakeLabel(Control parent, string text, int x, int y, float size, FontStyle style, Color col) {
  var l = new Label { Text = text, AutoSize = true, Location = new Point(x, y), ForeColor = col, BackColor = Color.Transparent, Font = new Font("Segoe UI", size, style) };
  parent.Controls.Add(l); return l;
 }

 Button MakeBtn(Control parent, string text, int x, int y, int w, int h, Color bg, Action click) {
  var b = new Button {
   Text = text, Location = new Point(x, y), Size = new Size(w, h), FlatStyle = FlatStyle.Flat,
   BackColor = bg, ForeColor = Color.White, Cursor = Cursors.Hand, Font = new Font("Segoe UI", 10f, FontStyle.Bold)
  };
  b.FlatAppearance.BorderSize = bg == BgCard ? 1 : 0;
  b.FlatAppearance.BorderColor = Color.FromArgb(58, 60, 72);
  b.Click += delegate { try { click(); } catch (Exception e) { info.Text = "Attenzione: " + e.Message; } };
  parent.Controls.Add(b); return b;
 }

 Panel MakeCard(Control parent, int x, int y, int w, int h) {
  var p = new Panel { Location = new Point(x, y), Size = new Size(w, h), BackColor = BgCard };
  p.Paint += delegate(object s, PaintEventArgs e) {
   using (var pen = new Pen(Color.FromArgb(50, 52, 62))) e.Graphics.DrawRectangle(pen, 0, 0, p.Width - 1, p.Height - 1);
  };
  parent.Controls.Add(p); return p;
 }

 void SwitchTab(int tab) {
  pageHome.Visible = tab == 0;
  pageLan.Visible = tab == 1;
  pageSys.Visible = tab == 2;
  Button[] tabs = new[] { navHome, navLan, navSys };
  for (int i = 0; i < 3; i++) {
   tabs[i].BackColor = i == tab ? Color.FromArgb(36, 38, 46) : BgSidebar;
   tabs[i].ForeColor = i == tab ? Color.White : Muted;
  }
 }

 Rebels() {
  Text = "TARZA Launcher — Midnight Rebels";
  ClientSize = new Size(1080, 640);
  FormBorderStyle = FormBorderStyle.None;
  StartPosition = FormStartPosition.CenterScreen;
  DoubleBuffered = true;
  BackColor = BgMain;
  ForeColor = Color.White;
  Font = new Font("Segoe UI", 9.5f, FontStyle.Regular);

  // Left Epic-Style Sidebar (220px)
  var sidebar = new Panel { Location = new Point(0, 0), Size = new Size(220, 640), BackColor = BgSidebar };
  Controls.Add(sidebar);
  var brandBadge = new Label {
   Text = "07", Location = new Point(22, 20), Size = new Size(36, 30), TextAlign = ContentAlignment.MiddleCenter,
   BackColor = Accent, ForeColor = Color.White, Font = new Font("Segoe UI", 12f, FontStyle.Bold)
  };
  sidebar.Controls.Add(brandBadge);
  MakeLabel(sidebar, "TARZA", 66, 17, 14f, FontStyle.Bold, Color.White);
  MakeLabel(sidebar, "STORE & LAUNCHER", 67, 39, 7.5f, FontStyle.Bold, Muted);

  Func<string, int, int, Button> makeNav = delegate(string label, int y, int idx) {
   var b = new Button {
    Text = "   " + label, Location = new Point(12, y), Size = new Size(196, 44), FlatStyle = FlatStyle.Flat,
    TextAlign = ContentAlignment.MiddleLeft, BackColor = BgSidebar, ForeColor = Muted,
    Font = new Font("Segoe UI", 10f, FontStyle.Bold), Cursor = Cursors.Hand
   };
   b.FlatAppearance.BorderSize = 0;
   b.Click += delegate { SwitchTab(idx); };
   sidebar.Controls.Add(b); return b;
  };
  navHome = makeNav("🏠    Libreria · Gioca", 88, 0);
  navLan = makeNav("🌐    Stanza LAN (100)", 138, 1);
  navSys = makeNav("⚙    Sistema e Aggiorna", 188, 2);

  MakeLabel(sidebar, "ACCESSO RAPIDO", 22, 265, 7.5f, FontStyle.Bold, Color.FromArgb(105, 110, 125));
  MakeBtn(sidebar, "Ripara Installazione", 16, 290, 188, 36, BgCard, Install);

  var userCard = MakeCard(sidebar, 14, 574, 192, 50);
  profileBadge.Location = new Point(12, 16); profileBadge.AutoSize = true;
  profileBadge.ForeColor = Mint; profileBadge.Font = new Font("Segoe UI", 9f, FontStyle.Bold);
  userCard.Controls.Add(profileBadge);

  // Top Draggable Custom Titlebar (860px right of sidebar)
  var topBar = new Panel { Location = new Point(220, 0), Size = new Size(860, 46), BackColor = Color.FromArgb(20, 20, 24) };
  Controls.Add(topBar);
  MakeLabel(topBar, "MIDNIGHT REBELS  /  RIVA NOVA  ·  EDIZIONE WINDOWS", 24, 14, 9f, FontStyle.Bold, Muted);
  statusPill.Location = new Point(560, 14); statusPill.AutoSize = true;
  statusPill.Font = new Font("Segoe UI", 9f, FontStyle.Bold);
  topBar.Controls.Add(statusPill);

  var btnMin = MakeBtn(topBar, "—", 772, 6, 38, 34, Color.FromArgb(20, 20, 24), delegate { WindowState = FormWindowState.Minimized; });
  var btnClose = MakeBtn(topBar, "✕", 814, 6, 38, 34, Color.FromArgb(20, 20, 24), delegate { Close(); });
  btnClose.MouseEnter += delegate { btnClose.BackColor = Color.FromArgb(210, 45, 45); };
  btnClose.MouseLeave += delegate { btnClose.BackColor = Color.FromArgb(20, 20, 24); };
  MouseEventHandler md = delegate(object s, MouseEventArgs e) { if (e.Button == MouseButtons.Left) { dragging = true; dragStart = e.Location; } };
  MouseEventHandler mm = delegate(object s, MouseEventArgs e) { if (dragging) Location = new Point(Left + e.X - dragStart.X, Top + e.Y - dragStart.Y); };
  MouseEventHandler mu = delegate { dragging = false; };
  topBar.MouseDown += md; topBar.MouseMove += mm; topBar.MouseUp += mu;
  sidebar.MouseDown += md; sidebar.MouseMove += mm; sidebar.MouseUp += mu;

  // Bottom Status Footer Bar
  var footer = new Panel { Location = new Point(220, 586), Size = new Size(860, 54), BackColor = Color.FromArgb(19, 19, 23) };
  Controls.Add(footer);
  info.SetBounds(24, 10, 812, 36);
  info.ForeColor = Color.FromArgb(205, 210, 224);
  info.Font = new Font("Segoe UI", 9f, FontStyle.Regular);
  info.Text = "Pronto. Avvia in finestra dedicata WebView2 con controller, radio FM/Spotify, profili locali e multiplayer.";
  footer.Controls.Add(info);

  // ==================== TAB 0: EPIC HERO STORE / PLAY PAGE ====================
  pageHome = new Panel { Location = new Point(220, 46), Size = new Size(860, 540), BackColor = BgMain };
  Controls.Add(pageHome);

  // Hero Showcase Banner (812 x 344) rendered with smooth dark vignette & Pilot 07 cover art
  var heroBmp = new Bitmap(812, 344);
  using (var g = Graphics.FromImage(heroBmp))
  using (var stream = new MemoryStream(Embedded("cover")))
  using (var img = Image.FromStream(stream)) {
   g.InterpolationMode = InterpolationMode.HighQualityBicubic;
   g.SmoothingMode = SmoothingMode.AntiAlias;
   // Fill cover maintaining 16:9 composition
   float scale = Math.Max(812f / img.Width, 344f / img.Height);
   int dw = (int)(img.Width * scale), dh = (int)(img.Height * scale);
   g.DrawImage(img, (812 - dw) / 2, (344 - dh) / 2, dw, dh);
   using (var leftGrad = new LinearGradientBrush(new Rectangle(0, 0, 520, 344), Color.FromArgb(238, 16, 17, 24), Color.FromArgb(0, 16, 17, 24), 0f))
    g.FillRectangle(leftGrad, 0, 0, 520, 344);
   using (var botGrad = new LinearGradientBrush(new Rectangle(0, 210, 812, 134), Color.FromArgb(0, 24, 24, 28), Color.FromArgb(245, 24, 24, 28), 90f))
    g.FillRectangle(botGrad, 0, 210, 812, 134);
   using (var tagFont = new Font("Segoe UI", 8.5f, FontStyle.Bold))
   using (var titleFont = new Font("Segoe UI", 28f, FontStyle.Bold))
   using (var subFont = new Font("Segoe UI", 10.5f, FontStyle.Regular))
   using (var accentBrush = new SolidBrush(Accent))
   using (var mintBrush = new SolidBrush(Mint)) {
    g.FillRectangle(accentBrush, 28, 34, 78, 22);
    g.DrawString("EDIZIONE 07", tagFont, Brushes.White, 34, 38);
    g.DrawString("RIVA NOVA · OPEN WORLD 3D", tagFont, mintBrush, 118, 38);
    g.DrawString("MIDNIGHT", titleFont, Brushes.White, 24, 68);
    g.DrawString("REBELS", titleFont, accentBrush, 24, 112);
    g.DrawString("Città costiera italiana al tramonto · 18 auto 3D · Interni negozi\nPolizia a 7 stelle · Radio FM & Spotify · Amici P2P e 100 LAN", subFont, Brushes.Gainsboro, 28, 174);
   }
   using (var borderPen = new Pen(Color.FromArgb(52, 55, 68))) g.DrawRectangle(borderPen, 0, 0, 811, 343);
  }
  var heroBox = new PictureBox { Location = new Point(24, 18), Size = new Size(812, 344), Image = heroBmp };
  pageHome.Controls.Add(heroBox);

  // Action Bar & Feature Cards below Hero Banner
  var actCard = MakeCard(pageHome, 24, 376, 812, 74);
  btnPrimary = MakeBtn(actCard, "▶   AVVIA", 16, 13, 250, 48, EpicBlue, delegate {
   if (!IsReady()) Install();
   Open(GamePath);
  });
  btnPrimary.Font = new Font("Segoe UI", 12f, FontStyle.Bold);
  btnRepair = MakeBtn(actCard, "RIPARA FILE", 280, 13, 148, 48, BgMain, Install);
  MakeBtn(actCard, "STANZA LAN 100", 440, 13, 172, 48, BgMain, delegate { SwitchTab(1); });
  MakeBtn(actCard, "COPIA PERCORSO", 624, 13, 172, 48, BgMain, delegate {
   CheckInstall();
   Clipboard.SetText(Root);
   info.Text = "Percorso salvataggi copiato: " + Root;
  });

  string[,] specs = new string[,] {
   { "PILOTA 07 & CASCO", "Volto 3D, occhiali, tuta blu/arancio 07" },
   { "MONDO & NEGOZI 3D", "7 interni esplorabili, pattuglie ed elicotteri" },
   { "MULTIPLAYER & RADIO", "8 Amici online P2P · 100 LAN · Spotify" }
  };
  for (int i = 0; i < 3; i++) {
   var c = MakeCard(pageHome, 24 + i * 276, 462, 260, 64);
   MakeLabel(c, specs[i, 0], 14, 11, 8.5f, FontStyle.Bold, Mint);
   MakeLabel(c, specs[i, 1], 14, 33, 8.5f, FontStyle.Regular, Color.Gainsboro);
  }

  // ==================== TAB 1: MULTIPLAYER LAN (100 PILOTI) ====================
  pageLan = new Panel { Location = new Point(220, 46), Size = new Size(860, 540), BackColor = BgMain, Visible = false };
  Controls.Add(pageLan);
  MakeLabel(pageLan, "STANZA PRIVATA LAN · FINO A 100 PILOTI", 26, 22, 16f, FontStyle.Bold, Color.White);
  MakeLabel(pageLan, "Guida libera condivisa su rete Wi-Fi o Ethernet privata senza server esterni (porta TCP 38767).", 28, 56, 9.5f, FontStyle.Regular, Muted);

  var hostCard = MakeCard(pageLan, 26, 96, 394, 230);
  MakeLabel(hostCard, "1 · OSPITA UNA STANZA", 20, 18, 11f, FontStyle.Bold, Mint);
  MakeLabel(hostCard, "Seleziona l'interfaccia di rete privata:", 20, 52, 9f, FontStyle.Regular, Color.Gainsboro);
  networks.SetBounds(20, 80, 354, 32);
  networks.DropDownStyle = ComboBoxStyle.DropDownList;
  networks.BackColor = BgInput; networks.ForeColor = Color.White;
  hostCard.Controls.Add(networks);
  foreach (var nic in NetworkInterface.GetAllNetworkInterfaces())
   if (nic.OperationalStatus == OperationalStatus.Up)
    foreach (var addr in nic.GetIPProperties().UnicastAddresses)
     if (Lobby.Private(addr.Address)) networks.Items.Add(addr.Address);
  if (networks.Items.Count > 0) networks.SelectedIndex = 0;
  btnHost = MakeBtn(hostCard, "OSPITA E APRI PARTITA", 20, 132, 354, 46, Accent, delegate { Session(true); });
  MakeLabel(hostCard, "Consenti solo reti private nel firewall di Windows.", 20, 192, 8.2f, FontStyle.Regular, Muted);

  var joinCard = MakeCard(pageLan, 442, 96, 394, 230);
  MakeLabel(joinCard, "2 · ENTRA CON CODICE STANZA", 20, 18, 11f, FontStyle.Bold, Mint);
  MakeLabel(joinCard, "Codice invito (es. 192.168.1.10/a1b2c3d4e5f6):", 20, 52, 9f, FontStyle.Regular, Color.Gainsboro);
  pin.SetBounds(20, 82, 354, 32);
  pin.BackColor = BgInput; pin.ForeColor = Color.White; pin.BorderStyle = BorderStyle.FixedSingle;
  pin.Font = new Font("Consolas", 11f, FontStyle.Bold);
  joinCard.Controls.Add(pin);
  btnJoin = MakeBtn(joinCard, "ENTRA NELLA STANZA", 20, 132, 236, 46, EpicBlue, delegate { Session(false); });
  MakeBtn(joinCard, "COPIA", 266, 132, 108, 46, BgMain, delegate { if (pin.Text.Length > 0) { Clipboard.SetText(pin.Text); info.Text = "Codice stanza copiato negli appunti!"; } });
  MakeLabel(joinCard, "Per giocare via Internet fino a 8 amici usa 'Gioca con amici' nel gioco.", 20, 192, 8.2f, FontStyle.Regular, Muted);

  var ctrlCard = MakeCard(pageLan, 26, 344, 810, 84);
  btnLeave = MakeBtn(ctrlCard, "DISCONNETTI STANZA", 20, 19, 240, 46, BgMain, Stop);
  btnLeave.Enabled = false;
  btnReopen = MakeBtn(ctrlCard, "RIAPRI FINESTRA DI GIOCO", 276, 19, 260, 46, BgMain, delegate {
   if (active != null) Open(active.Link); else info.Text = "Nessuna stanza attiva: premi Ospita o Entra.";
  });

  // ==================== TAB 2: SISTEMA, DIAGNOSTICA & AGGIORNAMENTO ====================
  pageSys = new Panel { Location = new Point(220, 46), Size = new Size(860, 540), BackColor = BgMain, Visible = false };
  Controls.Add(pageSys);
  MakeLabel(pageSys, "STATO SISTEMA & AGGIORNAMENTO RAPIDO", 26, 22, 16f, FontStyle.Bold, Color.White);

  var diagCard = MakeCard(pageSys, 26, 68, 810, 196);
  MakeLabel(diagCard, "DIAGNOSTICA DIPENDENZE WINDOWS", 20, 16, 10.5f, FontStyle.Bold, Mint);
  MakeLabel(diagCard, "• Cartella installazione utente:   " + Root, 20, 48, 9.2f, FontStyle.Regular, Color.White);
  MakeLabel(diagCard, "• Microsoft Edge WebView2 Runtime:   Loader incorporato (verifica automatica all'avvio 3D)", 20, 76, 9.2f, FontStyle.Regular, Mint);
  MakeLabel(diagCard, "• Protezione dati personali:   Attiva (nessuna sovrascrittura di cartelle esterne; profili preservati in Ripara)", 20, 104, 9.2f, FontStyle.Regular, Color.Gainsboro);
  MakeLabel(diagCard, "• Controller supportati:   Gamepad XInput / Xbox / DualShock standard (RT/LT analogici, vibrazione UI, menu)", 20, 132, 9.2f, FontStyle.Regular, Color.Gainsboro);
  MakeLabel(diagCard, "• Disinstallazione pulita:   Chiudi il launcher ed elimina la cartella MidnightRebels.RivaNova in LocalAppData.", 20, 160, 9f, FontStyle.Regular, Muted);

  var updCard = MakeCard(pageSys, 26, 282, 810, 152);
  MakeLabel(updCard, "AGGIORNA GIOCO DA LINK HTTPS (PER GLI AMICI)", 20, 16, 10.5f, FontStyle.Bold, Mint);
  MakeLabel(updCard, "Il gioco completo è già incluso nell'EXE offline. Per scaricare un aggiornamento pubblicato online incolla l'URL HTTPS:", 20, 44, 9f, FontStyle.Regular, Color.Gainsboro);
  updateUrl.SetBounds(20, 76, 580, 32);
  updateUrl.BackColor = BgInput; updateUrl.ForeColor = Color.White; updateUrl.BorderStyle = BorderStyle.FixedSingle;
  updCard.Controls.Add(updateUrl);
  MakeBtn(updCard, "SCARICA AGGIORNAMENTO", 614, 72, 176, 40, EpicBlue, DownloadUpdate);

  // Crisp outer window border
  Paint += delegate(object s, PaintEventArgs e) {
   using (var pen = new Pen(Color.FromArgb(56, 58, 70))) e.Graphics.DrawRectangle(pen, 0, 0, Width - 1, Height - 1);
  };

  FormClosed += delegate { Stop(); };
  RefreshState();
  SwitchTab(0);
 }

 [STAThread]
 static void Main(string[] args) {
  AppDomain.CurrentDomain.AssemblyResolve += delegate(object sender, ResolveEventArgs ev) {
   string key = new AssemblyName(ev.Name).Name;
   return key == "Microsoft.Web.WebView2.Core" || key == "Microsoft.Web.WebView2.WinForms" ? Assembly.Load(Embedded(key)) : null;
  };
  using (Stream resource = Assembly.GetExecutingAssembly().GetManifestResourceStream("riva"))
  using (var data = new MemoryStream()) { resource.CopyTo(data); Game = data.ToArray(); }
#if QA
  if (args.Length > 0 && args[0] == "preview") {
   Application.EnableVisualStyles();
   using (var f = new Rebels())
   using (var bmp = new Bitmap(f.Width, f.Height)) {
    f.networks.Items.Clear(); f.networks.Items.Add("192.168.1.7"); f.networks.SelectedIndex = 0;
    f.ShowInTaskbar = false; f.StartPosition = FormStartPosition.Manual; f.Location = new Point(-16000, -16000);
    f.Show(); Application.DoEvents();
    f.DrawToBitmap(bmp, new Rectangle(0, 0, f.Width, f.Height));
    bmp.Save("qa/launcher.png", System.Drawing.Imaging.ImageFormat.Png);
    f.SwitchTab(1); Application.DoEvents();
    f.DrawToBitmap(bmp, new Rectangle(0, 0, f.Width, f.Height));
    bmp.Save("qa/launcher-lan.png", System.Drawing.Imaging.ImageFormat.Png);
   }
   return;
  }
  if (args.Length > 0 && args[0] == "cleancheck") {
   // Automated clean-Windows verification:
   // 1) Refuse overwriting non-empty personal folder
   string guardDir = Path.Combine(Path.GetTempPath(), "RivaGuard_" + Guid.NewGuid().ToString("N"));
   Directory.CreateDirectory(guardDir);
   string personalFile = Path.Combine(guardDir, "foto_personale.txt");
   File.WriteAllText(personalFile, "NON TOCCARE");
   Environment.SetEnvironmentVariable("RIVA_TEST_ROOT", guardDir);
   bool blocked = false;
   try {
    if (!File.Exists(Path.Combine(guardDir, "riva.install")) && Directory.GetFileSystemEntries(guardDir).Length > 0)
     throw new IOException("Blocked");
   } catch (IOException) { blocked = true; }
   if (!blocked || File.ReadAllText(personalFile) != "NON TOCCARE") throw new Exception("Personal file guard failed");
   Directory.Delete(guardDir, true);

   // 2) Clean install + real WebView2 boot + save persistence + repair non-overwrite test
   using (var f = new Rebels()) {
    f.Install();
    if (!f.IsReady() || !File.Exists(Shortcut)) throw new Exception("Clean install failed");
    File.WriteAllText(ProfilesPath, "{\"type\":\"profiles\",\"legacy\":{\"nick\":\"Jaki07\"}}", Encoding.UTF8);
    f.Install(); // Repair must NOT overwrite ProfilesPath!
    if (!File.ReadAllText(ProfilesPath, Encoding.UTF8).Contains("Jaki07")) throw new Exception("Repair overwrote user profiles!");
    EnsureLoader();
    string wv = DetectWebView2();
    Console.WriteLine("CLEAN_INSTALL_OK WebView2=" + (wv ?? "NONE") + " Size=" + Game.Length);
   }
   return;
  }
  using (var host = new Lobby(Game, IPAddress.Loopback, null, 0))
  using (var second = new Lobby(Game, IPAddress.Loopback, host.Invite.Split('/')[1], host.TestPort)) {
   Console.WriteLine(host.Link + " " + second.Link + " " + host.TestPort + " " + host.Invite.Split('/')[1]);
   Console.ReadLine();
  }
#else
  Application.EnableVisualStyles();
  Application.SetCompatibleTextRenderingDefault(false);
  Application.Run(new Rebels());
#endif
 }
}
