/* Canyon Ultimate CFR: telaio da corsa in carbonio, orizzontale quasi piatto con radice alta allo sterzo, sterzo corto,
   foderi alti sottili e ribassati, obliquo che si allarga verso il movimento, forcella a steli dritti e sottili. */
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

    // Sterzo: angolo 73 gradi, asse arretrato di 45 mm (rake) sul perno anteriore; tubo sterzo corto (140-170 mm)
    const HA=73*Math.PI/180, tanH=1/Math.tan(HA), xA=G.front.x-.045/Math.sin(HA), y0=G.front.y;
    const ax=(y)=>V(xA-(y-y0)*tanH, y);
    const htBot=G.headB.y-.01, htTop=htBot+({gravel:.155, citta:.17}[type]||.142), stem=ax(htTop).add(V(0,.03));
    // Morsetto sella alla quota del telaio generico ma arretrato: piantone a 73,5 gradi
    const dir=new THREE.Vector3().subVectors(G.seat,G.bb).normalize();
    const Ps0=G.seat.clone().addScaledVector(dir, G.post), SA=73.5*Math.PI/180;
    const Ps=V(G.bb.x-(Ps0.y-G.bb.y)/Math.tan(SA), Ps0.y);
    const sB=V(G.bb.x+.006, G.bb.y+.012), sd=new THREE.Vector3().subVectors(Ps,sB).normalize();
    const onSeat=(y)=>sB.clone().addScaledVector(sd,(y-sB.y)/sd.y);
    const seatJy=G.bb.y+.89*(G.seat.y-G.bb.y), seatJ=onSeat(seatJy), mast=onSeat(seatJy+.026);

    // Tubo sterzo conico (35 mm sopra, 50 mm sotto)
    loft([ax(htBot-.008), ax((htBot+htTop)/2), ax(htTop)], [.028,.0245,.0215], [.025,.0215,.0185], F, 2.2, 12);
    // Copertura sterzo integrata a filo (niente distanziali): il manubrio monoscocca appoggia qui sopra
    loft([ax(htTop-.002), ax(htTop+.009)], [.0215,.0205], [.0185,.0175], m.dark, 2.4, 3);

    // Tubo orizzontale: rastremato da 45 mm allo sterzo a 30 mm al nodo sella, con raccordo svasato
    if(G.step){
      loft([onSeat(G.bb.y+.16), V(.05,.43), V(.3,.6), ax(htBot+.07)], [.024,.02,.021,.03], [.02,.017,.018,.024], F, 2.4);
    } else {
      // radice alta (60 mm) con bordo superiore a filo dello sterzo, poi tubo sottile quasi orizzontale
      const tt0=ax(htTop-.03).add(V(-.006,0)), tt1=seatJ.clone().addScaledVector(sd,-.002);
      loft([tt0, lerp(tt0,tt1,.08), lerp(tt0,tt1,.55), tt1], [.031,.024,.0185,.0165,.0158,.0165], [.022,.021,.019,.018,.016,.016], F, 2.3);
    }
    // Tubo obliquo: grande e schiacciato, si apre in un raccordo alto che avvolge la metà bassa dello sterzo
    // Tubo obliquo dritto: 50 mm allo sterzo, si allarga fino a ~80 mm al movimento
    const dt0=ax(htBot+.05).add(V(-.012,0)), dt1=V(G.bb.x+.03, G.bb.y+.032);
    loft([dt0, lerp(dt0,dt1,.12), lerp(dt0,dt1,.5), lerp(dt0,dt1,.85), dt1], [.025,.026,.029,.034,.039,.04], [.025,.026,.028,.032,.038,.04], F, 2.6);
    loft([ax(htBot+.004).add(V(-.008,0)), ax(htBot+.045).add(V(-.011,0)), ax(htBot+.095).add(V(-.006,0))], [.02,.029,.019], [.025,.026,.02], F, 2.4, 12);
    // Tubo piantone dritto (~34 mm) fino a un breve collare sopra il tubo orizzontale
    loft([sB.clone().add(V(-.004,-.01)), onSeat(G.bb.y+.07), onSeat(G.bb.y+.25), mast], [.034,.022,.0178,.017], [.034,.024,.0175,.0165], F, 2.2);
    loft([mast, mast.clone().addScaledVector(sd,.005)], [.0172,.0172], [.0165,.0165], m.dark, 2.6, 2);
    // Reggisella a D più sottile (27 mm) e testa del morsetto
    loft([mast.clone().addScaledVector(sd,-.04), Ps.clone().addScaledVector(sd,-.008)], [.0135,.0135], [.0115,.0115], m.dark, 2.6, 4);
    loft([Ps.clone().add(V(-.02,-.006)), Ps.clone().add(V(.016,.004))], [.012,.012], [.019,.019], m.dark, 3, 4);

    // Scatola del movimento centrale: larga e squadrata (PF86)
    const sh=new THREE.Shape(), bw=.092, bh=.072, br=.022; sh.moveTo(-bw/2+br,-bh/2);
    sh.lineTo(bw/2-br,-bh/2); sh.quadraticCurveTo(bw/2,-bh/2,bw/2,-bh/2+br); sh.lineTo(bw/2,bh/2-br); sh.quadraticCurveTo(bw/2,bh/2,bw/2-br,bh/2);
    sh.lineTo(-bw/2+br,bh/2); sh.quadraticCurveTo(-bw/2,bh/2,-bw/2,bh/2-br); sh.lineTo(-bw/2,-bh/2+br); sh.quadraticCurveTo(-bw/2,-bh/2,-bw/2+br,-bh/2);
    const bbG=new THREE.ExtrudeGeometry(sh,{depth:.07, bevelEnabled:true, bevelThickness:.008, bevelSize:.007, bevelSegments:3, curveSegments:6});
    bbG.translate(0,0,-.035); const bbM=new THREE.Mesh(bbG,F); bbM.position.copy(G.bb).add(V(.008,.006)); g.add(bbM);
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.0215,.0215,.094,24), m.dark); cup.rotation.x=Math.PI/2; cup.position.copy(G.bb); g.add(cup);

    // Carro posteriore: foderi bassi alti e asimmetrici, foderi alti dritti e sottili ribassati di 80 mm sotto l'orizzontale
    const R=G.rear, ssTop=onSeat(seatJy-.08);
    [-1,1].forEach(k=>{
      const CA = k>0 ? [.023,.019,.015,.011] : [.02,.017,.0135,.0105];
      loft([V(G.bb.x-.02,G.bb.y+.004,k*.03), V(lerp(G.bb,R,.3).x, lerp(G.bb,R,.3).y+.004, k*.047), V(R.x+.03,R.y+.002,k*.064), V(R.x+.004,R.y,k*.066)],
        CA, [.012,.011,.009,.0065], F, 3);
      loft([V(ssTop.x+.008,ssTop.y,k*.016), V(lerp(ssTop,R,.12).x, lerp(ssTop,R,.12).y, k*.024), V(R.x+.006,R.y+.012,k*.066)], [.0115,.0085,.0082,.008], [.0085,.0075,.007,.0068], F, 2.4);
      // forcellini
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.008,18), F); d.rotation.x=Math.PI/2; d.position.set(R.x+.004,R.y+.004,k*.066); g.add(d);
    });
    g.add(tube(V(R.x,R.y,-.08), V(R.x,R.y,.08), .0075, m.dark));

    // Forcella: testa a filo dello sterzo, steli dritti e sottili (34 -> 22 mm) fino al perno avanzato di 45 mm
    const Fr=G.front, bk=V(-.003,0);
    loft([ax(htBot+.008).add(bk), ax(htBot-.008).add(bk), ax(htBot-.026).add(bk)], [.0285,.028,.024], [.026,.04,.046], F, 2.4, 6);
    [-1,1].forEach(k=>{
      const c0=ax(htBot-.018).add(bk), F0=V(Fr.x,Fr.y+.004);
      loft([zv(c0,k*.034), zv(lerp(c0,F0,.5),k*.048), zv(F0,k*.053)], [.017,.0145,.011], [.013,.011,.0085], F, 2.4);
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
    const Pu=V(R.x-.012,R.y-.055,.05), Pl=V(R.x+.008,R.y-.1,.05);
    [Pu,Pl].forEach(p=>{ const w=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.006,16), m.dark); w.rotation.x=Math.PI/2; w.position.copy(p); g.add(w); });
    loft([V(Pu.x,Pu.y,.057), V(Pl.x,Pl.y,.057)], [.017,.019], [.003,.003], m.dark, 2, 2, 12);
    loft([V(R.x+.004,R.y-.012,.07), V(R.x-.01,R.y-.045,.085), V(Pu.x,Pu.y,.06)], [.012,.016,.012], [.008,.012,.008], m.dark, 2.6, 8, 12);
    const z=.05, B0=G.bb;
    const t0=V(B0.x-.01,B0.y+.097,z), t1=V(R.x,R.y+.036,z);
    g.add(tube(t0, t1, .004, m.dark));
    g.add(curve([t1, V(R.x-.034,R.y+.004,z), V(R.x-.012,R.y-.033,z),
      V(Pu.x+.012,Pu.y,z), V(Pu.x+.002,Pu.y-.02,z), V(Pl.x-.013,Pl.y+.002,z), V(Pl.x+.004,Pl.y-.012,z), V(B0.x-.045,B0.y-.094,z),
      V(B0.x,B0.y-.097,z), V(B0.x+.097,B0.y,z), V(B0.x+.068,B0.y+.07,z), t0], .004, m.dark));

    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',Ps.clone().add(V(0,.03)));
    attach(g,'stem',stem);
    return g;
  }
};
