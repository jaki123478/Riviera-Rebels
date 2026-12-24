# anteprime: viste a quadro (stesse inquadrature della scheda) e tre quarti
def anteprima(cart,quali):
    os.makedirs(cart,exist_ok=True);w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];bg.inputs[1].default_value=1
    g=nt.nodes.new('ShaderNodeTexGradient');tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,1.5708,0);rp=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],mp.inputs[0]);nt.links.new(mp.outputs[0],g.inputs[0]);nt.links.new(g.outputs[0],rp.inputs[0]);nt.links.new(rp.outputs[0],bg.inputs[0])
    e=rp.color_ramp.elements;e[0].position=0;e[0].color=(1,1,1,1);e[1].position=.55;e[1].color=(.10,.11,.12,1);x=e.new(.48);x.color=(.55,.62,.7,1)
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,0));p=bpy.context.object;m=bpy.data.materials.new('terra');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.3,.31,.33,1);p.data.materials.append(m)
    l=bpy.data.objects.new('sole',bpy.data.lights.new('sole','SUN'));l.data.energy=3;l.data.angle=.05;l.rotation_euler=(.7,.35,.5);S.collection.objects.link(l)
    S.render.engine='BLENDER_EEVEE';S.eevee.taa_render_samples=24;S.view_settings.view_transform='AgX';c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));S.collection.objects.link(c);S.camera=c;S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=90
    V3={'lato':((8,.0521,.7781),(0,.0521,.7781),4.8198,(2120,760)),'fronte':((0,-8,.8057),(0,0,.8057),1.9328,(1380,1200)),'dietro':((0,8,.808),(0,0,.808),1.9944,(1440,1200)),'alto':((0,0,8),(0,0,0),4.86,(1560,760)),
     'tre':((3.6,-4.3,1.55),(0,-.15,.62),0,(1500,900)),'quarti':((3.5,4.4,1.6),(0,.15,.62),0,(1500,900)),'muso':((1.3,-4.2,.95),(0,-1.6,.55),0,(1500,900)),'coda':((-1.6,4.3,1.1),(0,1.6,.62),0,(1500,900)),'ruota':((2.6,-2.4,.6),(.7,-1.5,.38),0,(1200,900)),'altot':((2.2,-3.2,4.2),(0,-.2,.6),0,(1500,900))}
    for n in quali:
        P,T,o,(rx,ry)=V3[n];c.location=P;d=Vector(T)-Vector(P);q=d.to_track_quat('-Z','Y');c.rotation_euler=q.to_euler()
        if n=='alto':c.rotation_euler=(0,0,1.5708)
        c.data.type='ORTHO' if o else 'PERSP'
        if o:c.data.ortho_scale=o
        else:c.data.lens=42
        S.render.pixel_aspect_y=KZ/KY if n=='lato' else 1
        S.render.resolution_x=rx;S.render.resolution_y=ry;S.render.filepath=os.path.join(cart,n+'.jpg');bpy.ops.render.render(write_still=True)
