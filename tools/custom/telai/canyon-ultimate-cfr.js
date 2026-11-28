/* Canyon Ultimate CFR: telaio da corsa in carbonio, tubi rastremati, foderi alti quasi a filo del tubo orizzontale,
   tubo sterzo conico con serie sterzo integrata, forcella a steli larghi con rake, scatola movimento larga. */
CUSTOM['telai/canyon-ultimate-cfr'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), F = colorMat({metalness:.1, roughness:.22});
    const G = geom(type);

    // Tubo a sezione variabile (superellisse) lungo una curva: A = semiasse nel piano della bici, B = semiasse in Z
    const samp = (arr, t)=>{ const k=t*(arr.length-1), i=Math.min(arr.length-2, Math.floor(k)), f=k-i; return arr[i]+(arr[i+1]-arr[i])*f; };
    function loft(pts, A, B, mat, e=2, n=36, rs=18, par=g){
      const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pos=[], idx=[], Z=V(0,0,1);
      const ring=(t)=>{ const p=c.getPointAt(t), T=c.getTangentAt(t);
        const w=Z.clone().addScaledVector(T,-T.dot(Z)).normalize(), u=new THREE.Vector3().crossVectors(T,w).normalize();
        const a=samp(A,t), b=samp(B,t), out=[];
        for(let j=0;j<rs;j++){ const th=j/rs*Math.PI*2, cs=Math.cos(th), sn=Math.sin(th);
          const x=a*Math.sign(cs)*Math.pow(Math.abs(cs),2/e), y=b*Math.sign(sn)*Math.pow(Math.abs(sn),2/e);
          out.push(p.clone().addScaledVector(u,x).addScaledVector(w,y)); }
        return {p, out}; };
      const rings=[]; for(let i=0;i<=n;i++) rings.push(ring(i/n));
      rings.forEach(r=>r.out.forEach(v=>pos.push(v.x,v.y,v.z)));
      for(let i=0;i<n;i++) for(let j=0;j<rs;j++){ const a=i*rs+j, b=i*rs+(j+1)%rs, cc=a+rs, d=b+rs; idx.push(a,cc,b, b,cc,d); }
      [[0,-1],[n,1]].forEach(([i,sg])=>{ const base=pos.length/3; const r=rings[i]; pos.push(r.p.x,r.p.y,r.p.z);
        r.out.forEach(v=>pos.push(v.x,v.y,v.z));
        for(let j=0;j<rs;j++){ const a=base+1+j, b=base+1+(j+1)%rs; if(sg<0) idx.push(base,b,a); else idx.push(base,a,b); } });
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
      const mesh=new THREE.Mesh(geo, mat); par.add(mesh); return mesh;
    }
    const zv=(p,z)=>V(p.x,p.y,z);

    // Sterzo: angolo 73 gradi, asse spostato indietro rispetto al perno anteriore (rake della forcella)
    const HA=73*Math.PI/180, tanH=1/Math.tan(HA), xA=G.front.x-.028, y0=G.front.y;
    const ax=(y)=>V(xA-(y-y0)*tanH, y);
    const htTop=G.headT.y-.04, htBot=G.headB.y-.03, stem=G.headT.clone().add(V(0,.03));
    // Reggisella: stessa retta movimento centrale -> punto sella del telaio generico
    const dir=new THREE.Vector3().subVectors(G.seat,G.bb).normalize();
    const Ps=G.seat.clone().addScaledVector(dir, G.post);
    const sB=V(G.bb.x+.022, G.bb.y+.012), sd=new THREE.Vector3().subVectors(Ps,sB).normalize();
    const onSeat=(y)=>sB.clone().addScaledVector(sd,(y-sB.y)/sd.y);
    const seatJy=G.bb.y+.78*(G.seat.y-G.bb.y), seatJ=onSeat(seatJy), mast=onSeat(seatJy+.03);

    // Tubo sterzo conico (35 mm sopra, 50 mm sotto)
    loft([ax(htBot-.004), ax((htBot+htTop)/2), ax(htTop)], [.028,.024,.0195], [.025,.021,.0175], F, 2.2, 12);
    // Serie sterzo integrata, distanziali a D e attacco del manubrio integrato
    const sp0=ax(htTop), sp1=ax(stem.y-.013), fwd=V(Math.sin(HA)*.008, Math.cos(HA)*.008);
    loft([sp0.clone().add(fwd), sp1.clone().add(fwd)], [.025,.026], [.018,.018], m.dark, 2.4, 4);
    loft([ax(stem.y).add(V(-.02,0)), stem.clone().add(V(.012,0))], [.019,.0165], [.019,.017], m.dark, 2.6, 6);
    g.add(tube(ax(stem.y+.016), ax(stem.y+.024), .017, m.dark));

    // Tubo orizzontale: rastremato da 45 mm allo sterzo a 30 mm al nodo sella, con raccordo svasato
    if(G.step){
      loft([onSeat(G.bb.y+.16), V(.05,.43), V(.3,.6), ax(htBot+.07)], [.024,.02,.021,.03], [.02,.017,.018,.024], F, 2.4);
    } else {
      const tt0=ax(htTop-.026);
      loft([tt0, lerp(tt0,seatJ,.12), lerp(tt0,seatJ,.5), seatJ.clone().addScaledVector(sd,-.004)], [.032,.0225,.019,.015,.0165], [.024,.021,.018,.0145,.015], F, 2.3);
    }
    // Tubo obliquo: grande e schiacciato, svasato allo sterzo e nella scatola del movimento
    const dt0=ax(htBot+.04), dt1=V(G.bb.x+.03, G.bb.y+.03);
    loft([dt0, lerp(dt0,dt1,.15), lerp(dt0,dt1,.6), dt1], [.042,.031,.029,.03,.036], [.029,.027,.028,.032,.038], F, 2.6);
    // Tubo piantone tondo e sottile con breve testa sopra il tubo orizzontale
    loft([sB.clone().add(V(-.004,-.01)), onSeat(G.bb.y+.07), onSeat(G.bb.y+.25), mast], [.033,.021,.0155,.015], [.034,.024,.016,.015], F, 2.2);
    g.add(tube(mast, mast.clone().addScaledVector(sd,.006), .0158, m.dark));
    // Reggisella sottile (27,2 mm) e testa del morsetto
    g.add(tube(mast.clone().addScaledVector(sd,-.04), Ps, .0136, m.dark));
    loft([Ps.clone().add(V(-.018,-.004)), Ps.clone().add(V(.018,.004))], [.012,.012], [.02,.02], m.dark, 3, 4);

    // Scatola del movimento centrale: larga e squadrata (PF86)
    const sh=new THREE.Shape(), bw=.092, bh=.072, br=.022; sh.moveTo(-bw/2+br,-bh/2);
    sh.lineTo(bw/2-br,-bh/2); sh.quadraticCurveTo(bw/2,-bh/2,bw/2,-bh/2+br); sh.lineTo(bw/2,bh/2-br); sh.quadraticCurveTo(bw/2,bh/2,bw/2-br,bh/2);
    sh.lineTo(-bw/2+br,bh/2); sh.quadraticCurveTo(-bw/2,bh/2,-bw/2,bh/2-br); sh.lineTo(-bw/2,-bh/2+br); sh.quadraticCurveTo(-bw/2,-bh/2,-bw/2+br,-bh/2);
    const bbG=new THREE.ExtrudeGeometry(sh,{depth:.07, bevelEnabled:true, bevelThickness:.008, bevelSize:.007, bevelSegments:3, curveSegments:6});
    bbG.translate(0,0,-.035); const bbM=new THREE.Mesh(bbG,F); bbM.position.copy(G.bb).add(V(.008,.006)); g.add(bbM);
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.0215,.0215,.094,24), m.dark); cup.rotation.x=Math.PI/2; cup.position.copy(G.bb); g.add(cup);

    // Carro posteriore: foderi bassi alti e asimmetrici, foderi alti dritti e sottili che arrivano quasi al tubo orizzontale
    const R=G.rear, ssTop=onSeat(seatJy-.03);
    [-1,1].forEach(k=>{
      const deep = k>0 ? .019 : .016;
      loft([V(G.bb.x-.02,G.bb.y+.004,k*.03), V(lerp(G.bb,R,.3).x, lerp(G.bb,R,.3).y+.004, k*.047), V(R.x+.03,R.y+.002,k*.064), V(R.x+.004,R.y,k*.066)],
        [deep,.014,.009,.0075], [.012,.011,.008,.006], F, 2.4);
      loft([V(ssTop.x+.006,ssTop.y,k*.013), V(lerp(ssTop,R,.3).x, lerp(ssTop,R,.3).y, k*.03), V(R.x+.006,R.y+.012,k*.066)], [.0105,.0075,.0065], [.0085,.0065,.006], F, 2.3);
      // forcellini
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.008,18), F); d.rotation.x=Math.PI/2; d.position.set(R.x+.004,R.y+.004,k*.066); g.add(d);
    });
    g.add(tube(V(R.x,R.y,-.08), V(R.x,R.y,.08), .0075, m.dark));

    // Forcella: steli larghi alla testa (45 mm) che si assottigliano (25 mm) e piegano in avanti verso il perno
    const Fr=G.front, cr=ax(htBot-.004);
    loft([ax(htBot+.012), cr, ax(htBot-.03)], [.0285,.0285,.026], [.026,.044,.046], F, 2.4, 6);
    [-1,1].forEach(k=>{
      const c1=ax(htBot-.05), F0=V(Fr.x,Fr.y+.004);
      const pts=[zv(ax(htBot-.012),k*.03), zv(c1,k*.044), zv(lerp(c1,F0,.5).add(V(.004,0)),k*.05), zv(lerp(c1,F0,.85).add(V(.003,0)),k*.052), zv(F0,k*.053)];
      loft(pts, [.023,.02,.016,.0135,.012], [.013,.012,.01,.009,.0085], F, 2.3);
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.008,18), F); d.rotation.x=Math.PI/2; d.position.set(Fr.x,Fr.y+.002,k*.053); g.add(d);
    });
    g.add(tube(V(Fr.x,Fr.y,-.062), V(Fr.x,Fr.y,.062), .0075, m.dark));

    // Pinze freno a disco flat mount (lato sinistro)
    const cal=(c,ang)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(.055,.028,.03), m.dark); b.position.copy(c); b.rotation.z=ang; g.add(b); };
    cal(V(R.x+.066,R.y+.025,-.078), -.25); cal(V(Fr.x-.045,Fr.y+.066,-.074), 2.15);

    if(G.step){ const fender=(pos,start,len)=>{ const f=new THREE.Mesh(new THREE.TorusGeometry(.365,.012,8,48,len), F); f.position.copy(pos); f.rotation.z=start; f.scale.z=3; g.add(f); };
      fender(G.rear,Math.PI*.18,Math.PI*.75); fender(G.front,Math.PI*.08,Math.PI*.7); }

    // Trasmissione: guarnitura 48/35 con misuratore di potenza, gruppo CRANKSET attorno al movimento (asse Z)
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
    const ring=(r,z,t)=>{ const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,64), m.dark); o.position.z=z; o.scale.z=.35; cs.add(o); };
    ring(.097,.052,.008); ring(.071,.045,.007);
    const spider=new THREE.Mesh(new THREE.CylinderGeometry(.058,.058,.012,40), m.dark); spider.rotation.x=Math.PI/2; spider.position.z=.058; cs.add(spider);
    cs.add(tube(V(0,0,-.082), V(0,0,.082), .0145, m.metal));
    const a=.5;
    [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([k,ang,side])=>{
      const end=V(Math.cos(ang)*.17, Math.sin(ang)*.17, k*.09);
      const p0=V(0,0,k*.078), p1=V(Math.cos(ang)*.09,Math.sin(ang)*.09,k*.084);
      loft([p0,p1,end], [.02,.013,.011], [.009,.0075,.007], m.dark, 2.6, 12, 12, cs);
      attach(cs,'pedal_'+side,end);
    });
    // Cassetta 10-33, cambio posteriore e catena
    const cog=new THREE.Mesh(new THREE.CylinderGeometry(.022,.058,.036,32), m.metal); cog.rotation.x=Math.PI/2; cog.position.set(R.x,R.y,.053); g.add(cog);
    const Pu=V(R.x-.012,R.y-.064,.05), Pl=V(R.x+.01,R.y-.13,.05);
    [Pu,Pl].forEach(p=>{ const w=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.006,16), m.dark); w.rotation.x=Math.PI/2; w.position.copy(p); g.add(w); });
    loft([V(Pu.x,Pu.y,.057), V(Pl.x,Pl.y,.057)], [.017,.019], [.003,.003], m.dark, 2, 2, 12);
    loft([V(R.x+.004,R.y-.012,.07), V(R.x-.01,R.y-.045,.085), V(Pu.x,Pu.y,.06)], [.012,.016,.012], [.008,.012,.008], m.dark, 2.6, 8, 12);
    const z=.05, B0=G.bb;
    const t0=V(B0.x-.01,B0.y+.097,z), t1=V(R.x,R.y+.036,z);
    g.add(tube(t0, t1, .004, m.dark));
    g.add(curve([t1, V(R.x-.034,R.y+.004,z), V(R.x-.012,R.y-.033,z),
      V(Pu.x+.012,Pu.y,z), V(Pu.x+.002,Pu.y-.02,z), V(Pl.x-.013,Pl.y+.002,z), V(Pl.x+.002,Pl.y-.013,z), V((Pl.x+B0.x)/2,(Pl.y+B0.y-.097)/2,z),
      V(B0.x,B0.y-.097,z), V(B0.x+.097,B0.y,z), V(B0.x+.068,B0.y+.07,z), t0], .004, m.dark));

    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',Ps.clone().add(V(0,.03)));
    attach(g,'stem',stem);
    return g;
  }
};
