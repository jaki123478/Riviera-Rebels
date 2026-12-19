using Stride.CommunityToolkit.Engine;
using Stride.CommunityToolkit.Rendering.ProceduralModels;
using Stride.Core.Mathematics;
using Stride.Engine;
using Stride.Games;
using Stride.Input;
using Stride.Rendering;
using Stride.Graphics;
using Stride.Rendering.Materials;
using Stride.Rendering.Materials.ComputeColors;

// Midnight Rebels – edizione nativa (Stride). Tappa 1: città, auto, telecamera.
using var game = new Game();
Entity car = null!, cam = null!;
float speed = 0, heading = 0, camYaw = 0;
var rng = new Random(7);

game.Run(new SceneSetup3D { WindowTitle = "Midnight Rebels – Riva Nova" }, start: root =>
{
    cam = root.Entities.First(e => e.Get<CameraComponent>() != null);
    foreach (var c in cam.GetAll<ScriptComponent>().ToList()) cam.Remove(c); // telecamera gestita da noi
    cam.Get<CameraComponent>().VerticalFieldOfView = 60; cam.Get<CameraComponent>().FarClipPlane = 2000;
    // Sole basso del tardo pomeriggio con ombre morbide a cascata
    foreach (var l in root.Entities.Select(e => e.Get<Stride.Engine.LightComponent>()).Where(l => l?.Type is Stride.Rendering.Lights.LightDirectional))
    {
        var d = (Stride.Rendering.Lights.LightDirectional)l!.Type;
        d.Color = new Stride.Rendering.Colors.ColorRgbProvider(new Color(255, 214, 170));
        l.Intensity = 6;
        d.Shadow.Enabled = true; d.Shadow.Size = Stride.Rendering.Lights.LightShadowMapSize.XLarge;
        d.Shadow.Filter = new Stride.Rendering.Lights.LightShadowMapFilterTypePcf { FilterSize = Stride.Rendering.Lights.LightShadowMapFilterTypePcfSize.Filter7x7 };
        ((Stride.Rendering.Lights.LightDirectionalShadowMap)d.Shadow).CascadeCount = Stride.Rendering.Lights.LightShadowMapCascadeCount.FourCascades;
        l.Entity.Transform.Rotation = Quaternion.RotationYawPitchRoll(MathUtil.DegreesToRadians(35), MathUtil.DegreesToRadians(-25), 0);
    }
    // Post-processing: bloom, riflessi in screen space, antialiasing, tonemapping filmico
    var fx = FindFwd(game.SceneSystem.GraphicsCompositor.Game)?.PostEffects as Stride.Rendering.Images.PostProcessingEffects;
    if (fx != null)
    {
        fx.Bloom.Enabled = true; fx.Bloom.Amount = 0.25f;
        fx.LocalReflections.Enabled = true;
        fx.AmbientOcclusion.Enabled = true;
        foreach (var t in fx.ColorTransforms.Transforms.OfType<Stride.Rendering.Images.ToneMap>()) t.Operator = new Stride.Rendering.Images.ToneMapHejl2Operator();
        fx.Antialiasing.Enabled = true;
    }

    Material Mat(Color c, float metal, float gloss) => game.CreateMaterial(c, gloss, metal);
    var asphalt = Pbr("asphalt_02", 40);
    var walk = Pbr("concrete_floor_02", 12);
    var line = Mat(new Color(230, 220, 170), 0, 0.3f);
    Material[] facades = [Pbr("brick_wall_001", 6), Mat(new Color(70, 80, 95), 0.9f, 0.92f),
                          Pbr("concrete_floor_02", 5), Mat(new Color(40, 50, 60), 0.95f, 0.95f)];

    void Box(Vector3 size, Vector3 pos, Material m, Entity? parent = null)
    {
        var e = game.CreatePrimitive(Primitive3D.Box(size), new PrimitiveEntityOptions { Material = m, Position = pos });
        if (parent != null) parent.AddChild(e); else e.Scene = root;
    }

    // Griglia urbana: isolati 60 m, strade 16 m
    const int N = 6; const float block = 60, road = 16, cell = block + road;
    float half = N * cell / 2;
    Box(new Vector3(N * cell + 200, 0.2f, N * cell + 200), new Vector3(0, -0.1f, 0), asphalt);
    for (int i = 0; i <= N; i++)
    {
        float p = -half + i * cell - road / 2;
        Box(new Vector3(0.25f, 0.02f, N * cell), new Vector3(p, 0.01f, 0), line);
        Box(new Vector3(N * cell, 0.02f, 0.25f), new Vector3(0, 0.01f, p), line);
    }
    for (int x = 0; x < N; x++)
        for (int z = 0; z < N; z++)
        {
            var c0 = new Vector3(-half + x * cell + block / 2, 0, -half + z * cell + block / 2);
            Box(new Vector3(block, 0.25f, block), c0 + new Vector3(0, 0.125f, 0), walk);
            for (int b = 0; b < 4; b++)
            {
                float h = 12 + (float)rng.NextDouble() * (x == N / 2 ? 90 : 40);
                var off = new Vector3((b % 2 - 0.5f) * 28, h / 2 + 0.25f, (b / 2 - 0.5f) * 28);
                Box(new Vector3(24, h, 24), c0 + off, facades[rng.Next(facades.Length)]);
            }
        }

    // Auto: carrozzeria, abitacolo, ruote
    car = new Entity("Auto") { Scene = root };
    car.Transform.Position = new Vector3(-half - road / 2 + cell, 0, 0);
    Box(new Vector3(1.9f, 0.6f, 4.4f), new Vector3(0, 0.6f, 0), Mat(new Color(160, 15, 20), 0.9f, 0.85f), car);
    Box(new Vector3(1.6f, 0.5f, 2.2f), new Vector3(0, 1.15f, -0.2f), Mat(new Color(15, 18, 22), 0.2f, 0.95f), car);
    foreach (var (wx, wz) in new[] { (-0.95f, 1.4f), (0.95f, 1.4f), (-0.95f, -1.4f), (0.95f, -1.4f) })
        Box(new Vector3(0.3f, 0.66f, 0.66f), new Vector3(wx, 0.33f, wz), Mat(new Color(20, 20, 20), 0, 0.4f), car);

    static Stride.Rendering.Compositing.ForwardRenderer? FindFwd(Stride.Rendering.Compositing.ISceneRenderer? r) => r switch { Stride.Rendering.Compositing.ForwardRenderer f => f, Stride.Rendering.Compositing.SceneCameraRenderer s => FindFwd(s.Child), Stride.Rendering.Compositing.SceneRendererCollection c => c.Children.Select(FindFwd).FirstOrDefault(x => x != null), _ => null };
    // Materiale PBR da texture Poly Haven (CC0): colore, normal map, ruvidità
    Material Pbr(string id, float tile)
    {
        Texture Tex(string m) { using var s = File.OpenRead(Path.Combine(AppContext.BaseDirectory, "assets", $"{id}_{m}.jpg")); return Texture.Load(game.GraphicsDevice, s); }
        var uv = new Vector2(tile);
        return Material.New(game.GraphicsDevice, new MaterialDescriptor
        {
            Attributes = new MaterialAttributes
            {
                Diffuse = new MaterialDiffuseMapFeature(new ComputeTextureColor(Tex("Diffuse")) { Scale = uv }),
                Surface = new MaterialNormalMapFeature(new ComputeTextureColor(Tex("nor_gl")) { Scale = uv }),
                MicroSurface = new MaterialGlossinessMapFeature(new ComputeTextureScalar(Tex("Rough"), TextureCoordinate.Texcoord0, uv, Vector2.Zero)) { Invert = true },
                DiffuseModel = new MaterialDiffuseLambertModelFeature(),
                Specular = new MaterialMetalnessMapFeature(new ComputeFloat(0)),
                SpecularModel = new MaterialSpecularMicrofacetModelFeature(),
            }
        }, game.Content);
    }
}, update: (root, time) =>
{
    float dt = (float)time.Elapsed.TotalSeconds; var k = game.Input;
    float throttle = (k.IsKeyDown(Keys.W) || k.IsKeyDown(Keys.Up) ? 1 : 0) - (k.IsKeyDown(Keys.S) || k.IsKeyDown(Keys.Down) ? 1 : 0);
    float steer = (k.IsKeyDown(Keys.A) || k.IsKeyDown(Keys.Left) ? 1 : 0) - (k.IsKeyDown(Keys.D) || k.IsKeyDown(Keys.Right) ? 1 : 0);
    bool brake = k.IsKeyDown(Keys.Space);

    // Modello arcade: accelerazione, attrito, freno, sterzo dipendente dalla velocità
    speed += throttle * (throttle * speed < 0 ? 30 : 14) * dt;
    speed -= speed * (brake ? 2.5f : 0.35f) * dt;
    speed = Math.Clamp(speed, -15, 70);
    heading += steer * Math.Clamp(Math.Abs(speed) / 8, 0, 1) * 1.6f * Math.Sign(speed) * dt / (1 + Math.Abs(speed) / 40);
    var fwd = new Vector3(MathF.Sin(heading), 0, MathF.Cos(heading));
    car.Transform.Position += fwd * speed * dt;
    car.Transform.Rotation = Quaternion.RotationY(heading);

    // Telecamera inseguitrice morbida
    camYaw += (heading - camYaw) * Math.Min(1, 4 * dt);
    var back = new Vector3(MathF.Sin(camYaw), 0, MathF.Cos(camYaw));
    var target = car.Transform.Position - back * 9 + Vector3.UnitY * 3.5f;
    cam.Transform.Position = Vector3.Lerp(cam.Transform.Position, target, Math.Min(1, 6 * dt));
    var look = car.Transform.Position + Vector3.UnitY * 1.2f - cam.Transform.Position;
    cam.Transform.Rotation = Quaternion.RotationYawPitchRoll(MathF.Atan2(-look.X, -look.Z), MathF.Asin(look.Y / look.Length()), 0);

    if (k.IsKeyPressed(Keys.Escape)) game.Exit();
});
