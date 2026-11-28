/* Time Xpro 12: corpo in carbonio a farfalla (cupola centrale rialzata che scende con un raccordo concavo sul muso più basso),
   placchette d'acciaio rialzate sulle ali, listello lungo rastremato a punta, guscio di punta con bordo a V e tampone smussato,
   ganascia posteriore a V con rampe laterali inclinate e canale centrale scuro, finestra passante quadra tra ganascia e corpo,
   mozzo con collo svasato, anello di spalla, collare e filetto 9/16". Origine sulla faccia della pedivella, pedale verso +Z. */
CUSTOM['pedali/time-xpro-12'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), m2 = mats(), B = colorMat({metalness:.15, roughness:.55});
    const S = m.metal; S.color.set(0x77756f); S.metalness = .8; S.roughness = .35;   // alberino in titanio
    const P = m.rotor; P.color.set(0x6c6c69); P.metalness = .3; P.roughness = .5; P.side = THREE.FrontSide;   // placchette
    const D = m.dark, DS = m2.metal; DS.color.set(0x4a4a4c); DS.metalness = .7; DS.roughness = .45;   // piastrina della ganascia
    // coordinate prese dalla foto vista dall'alto (px), 11,5 px/mm; asse dell'alberino a u = 560, pedivella a v = 955
    const K = 11500, X = u => (560-u)/K, Zp = v => (955-v)/K, ZC = Zp(308), U = x => 560-x*K, Vv = z => 955-z*K;
    const P2 = ([u,v]) => new THREE.Vector2(X(u), -Zp(v));
    const cl = (a,b,t) => Math.max(a, Math.min(b, t));

    // contorno con spigoli raccordati (r in metri, numero o elenco per vertice), campionato ogni ~0,8 mm
    function outline(pts, r){
      const q = pts.map(([u,v]) => new THREE.Vector2(X(u), Zp(v))), n = q.length, path = new THREE.Path();
      for(let i=0;i<n;i++){
        const a = q[(i+n-1)%n], b = q[i], c = q[(i+1)%n], ri = Array.isArray(r) ? r[i] : r;
        const da = a.clone().sub(b), dc = c.clone().sub(b), ra = Math.min(ri, da.length()*.45), rc = Math.min(ri, dc.length()*.45);
        const p1 = b.clone().add(da.normalize().multiplyScalar(ra)), p2 = b.clone().add(dc.normalize().multiplyScalar(rc));
        if(i===0) path.moveTo(p1.x,p1.y); else path.lineTo(p1.x,p1.y);
        path.quadraticCurveTo(b.x,b.y,p2.x,p2.y);
      }
      path.closePath();
      const raw = path.getPoints(6), out = [];
      for(let i=0;i<raw.length-1;i++){ const a = raw[i], b = raw[i+1], k = Math.max(1, Math.ceil(a.distanceTo(b)/.0008));
        if(a.distanceTo(b) < 1e-7) continue;
        for(let j=0;j<k;j++) out.push([a.x+(b.x-a.x)*j/k, a.y+(b.y-a.y)*j/k]); }
      return out;
    }
    function mkPoly(Q){
      const n = Q.length;
      return {
        inside(x,z){ let c = false; for(let i=0,j=n-1;i<n;j=i++){ const [xi,zi] = Q[i], [xj,zj] = Q[j];
          if(((zi>z)!==(zj>z)) && x < (xj-xi)*(z-zi)/(zj-zi)+xi) c = !c; } return c; },
        near(x,z){ let best = 1e9, bx = 0, bz = 0;
          for(let i=0;i<n;i++){ const [ax,az] = Q[i], [cx,cz] = Q[(i+1)%n], dx = cx-ax, dz = cz-az, L = dx*dx+dz*dz;
            const t = L>0 ? cl(0,1,((x-ax)*dx+(z-az)*dz)/L) : 0, px = ax+t*dx, pz = az+t*dz, d = (x-px)**2+(z-pz)**2;
            if(d<best){ best = d; bx = px; bz = pz; } }
          return {d:Math.sqrt(best), x:bx, z:bz}; }
      };
    }
    const roundDrop = r => d => d>=r ? 0 : r-Math.sqrt(r*r-(r-d)**2);
    const chamfer = (w,c) => d => d>=w ? 0 : c*(1-d/w);
    // solido a campo d'altezza: faccia superiore top(x,z) e inferiore bot(x,z) su una griglia ritagliata dal contorno
    function solid(Q, top, bot, mat, o){
      const poly = mkPoly(Q), dT = o.dT || (()=>0), dB = o.dB || (()=>0), pos = [], idx = [], n = Q.length;
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      Q.forEach(([x,z]) => { x0 = Math.min(x0,x); x1 = Math.max(x1,x); z0 = Math.min(z0,z); z1 = Math.max(z1,z); });
      // griglia: i punti esterni scivolano sul contorno; si tengono solo le celle che toccano l'interno
      function grid(step, up){
        const nx = Math.ceil((x1-x0)/step)+1, nz = Math.ceil((z1-z0)/step)+1, gx = (x1-x0)/(nx-1), gz = (z1-z0)/(nz-1);
        const vp = [], ins = [], map = new Int32Array(nx*nz).fill(-1);
        for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){
          let x = x0+gx*i, z = z0+gz*j, d = 0;
          const q = poly.near(x,z), inn = poly.inside(x,z);
          if(inn) d = q.d; else { x = q.x; z = q.z; }
          vp.push([x, up ? top(x,z)-dT(d) : bot(x,z)+dB(d), z]); ins.push(inn);
        }
        const vid = k => { if(map[k]<0){ map[k] = pos.length/3; pos.push(...vp[k]); } return map[k]; };
        for(let j=0;j<nz-1;j++) for(let i=0;i<nx-1;i++){ const a = j*nx+i, b = a+1, c = a+nx, e = c+1;
          if(!(ins[a]||ins[b]||ins[c]||ins[e]||poly.inside(x0+gx*(i+.5), z0+gz*(j+.5)))) continue;
          const A = vid(a), Bq = vid(b), Cq = vid(c), E = vid(e);
          if(up) idx.push(A,Cq,Bq, Bq,Cq,E); else idx.push(A,Bq,Cq, Bq,E,Cq); }
      }
      grid(o.step || .0008, true); if(!o.noBottom) grid(o.stepB || .002, false);
      let A = 0; for(let i=0;i<n;i++){ const [xa,za] = Q[i], [xb,zb] = Q[(i+1)%n]; A += xa*zb-xb*za; }
      const base = pos.length/3;
      Q.forEach(([x,z]) => pos.push(x, top(x,z)-dT(0), z, x, bot(x,z)+dB(0), z));
      for(let i=0;i<n;i++){ const t0 = base+2*i, b0 = t0+1, t1 = base+2*((i+1)%n), b1 = t1+1;
        if(A>0) idx.push(b0,t0,b1, b1,t0,t1); else idx.push(b0,b1,t0, t0,b1,t1); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, mat));
      return (x,z) => top(x,z)-dT(poly.inside(x,z) ? poly.near(x,z).d : 0);
    }
    // estrusione semplice lungo +Y da y0 a y1
    function slab(shape, y0, y1, bev, mat){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:2, curveSegments:4});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    function rshape(path, pts, r){
      const q = pts.map(P2), n = q.length;
      for(let i=0;i<n;i++){ const a = q[(i+n-1)%n], b = q[i], c = q[(i+1)%n];
        const da = a.clone().sub(b), dc = c.clone().sub(b), ra = Math.min(r, da.length()*.45), rc = Math.min(r, dc.length()*.45);
        const p1 = b.clone().add(da.normalize().multiplyScalar(ra)), p2 = b.clone().add(dc.normalize().multiplyScalar(rc));
        if(i===0) path.moveTo(p1.x,p1.y); else path.lineTo(p1.x,p1.y);
        path.quadraticCurveTo(b.x,b.y,p2.x,p2.y); }
      path.closePath(); return path;
    }
    const box = (u0,u1,v0,v1,y0,y1,mat) => { const b = new THREE.Mesh(new THREE.BoxGeometry((u1-u0)/K, y1-y0, (v1-v0)/K), mat);
      b.position.set(X((u0+u1)/2), (y0+y1)/2, Zp((v0+v1)/2)); g.add(b); return b; };
    const mir = p => p.map(([u,v]) => [u, 616-v]).reverse();
    // riporto sottile che segue una superficie: da surf+lo a surf+hi
    const skin = (pts, r, surf, lo, hi, mat, round, step) =>
      solid(outline(pts, r), (x,z) => surf(x,z)+hi, (x,z) => surf(x,z)+lo, mat, {dT:roundDrop(round), step:step||.0005, noBottom:true});

    const ss = t => { t = cl(0,1,t); return t*t*(3-2*t); };
    const lin = (pts, w) => { if(w<=pts[0][0]) return pts[0][1];
      for(let i=1;i<pts.length;i++) if(w<=pts[i][0]){ const [a,b] = pts[i-1], [c,d] = pts[i]; return b+(d-b)*(w-a)/(c-a); }
      return pts[pts.length-1][1]; };

    // corpo a farfalla con tacca posteriore per la finestra; cupola alta su ali e centro, muso più basso oltre la vita concava
    const BODY_T = [[332,124],[440,18],[552,0],[602,20],[640,62],[684,124],[704,150],[1078,154]];
    const BODY_R = [.0025,.006,.005,.004,.004,.003,.003,.0075];
    const NOTCH = [[332,405],[420,405],[420,211],[332,211]];
    const BODY = BODY_T.concat(mir(BODY_T), NOTCH), BR = BODY_R.concat(BODY_R.slice().reverse(), [.0004,.0008,.0008,.0004]);
    const waist = w => lin([[0,790],[43,790],[88,755],[158,715]], w);     // bordo della cupola (px)
    const capEdge = w => lin([[0,930],[38,930],[156,895]], w);             // bordo a V del guscio di punta
    const bodyTop = (x,z) => { const u = U(x), w = Math.abs(Vv(z)-308), xm = (u-560)/11.5, wm = w/11.5;
      const dome = (xm<=0 ? 9.4-.0022*xm*xm : 9.4-.0012*xm*xm) - 1.2*(Math.max(0,wm-10)/16)**2;
      const nose = 7.9 - .7*cl(0,1,(u-790)/290) + .45*ss((u-capEdge(w))/5);
      const t = ss((u-waist(w))/16);
      return (dome*(1-t) + nose*t)/1000; };
    const bodyBot = (x,z) => { const xm = -x*1000, w = Math.abs(z-ZC)*1000;
      let b = -4.3 - 1.7*cl(0,1,(xm-8)/10) + 1.6*cl(0,1,(xm-20)/25);
      b += 2.0*Math.max(0,(w-12)/15)**2;
      return b/1000; };
    const surf = solid(outline(BODY, BR), bodyTop, bodyBot, B, {dT:roundDrop(.0016), dB:roundDrop(.001), step:.0006});

    // placchette d'acciaio rialzate sulle ali, con triangolo scuro anteriore
    const PAD = [[358,104],[398,60],[450,30],[492,18],[578,18],[614,52],[652,100],[684,164],[666,166],[604,122],[548,108]];
    const TRI = [[368,97],[416,60],[438,97]];
    [PAD, mir(PAD)].forEach(pp => skin(pp, .0015, surf, -.0006, .0005, P, .0003));
    [TRI, mir(TRI)].forEach(tr => skin(tr, .0008, surf, -.0004, .0007, D, .0001, .0003));
    // listello lungo rastremato con punta verso il muso, piano e più sporgente sul muso basso (senza scritte)
    { const L = outline([[680,268],[936,268],[982,308],[936,348],[680,348]], [.0034,.0008,.0003,.0008,.0034]);
      solid(L, (x,z) => (10.1 - .9*cl(0,1,(U(x)-680)/300))/1000, (x,z) => surf(x,z)-.0005, D, {dT:roundDrop(.0005), step:.0005, noBottom:true}); }
    // giunta diritta sul muso, bordo a V del guscio e tampone di punta rialzato e smussato
    const SEAM = [[875,156],[882,156],[892,264],[885,264]], CAPL = [[893,154],[900,154],[934,266],[927,266]];
    [SEAM, mir(SEAM), CAPL, mir(CAPL)].forEach(p => skin(p, .0001, surf, -.0004, .0001, D, .00004, .0002));
    skin([[1010,190],[1050,196],[1072,238],[1075,308],[1072,378],[1050,420],[1010,426]], .002, surf, -.0006, .0009, D, .0007, .0004);

    // ganascia posteriore a V: rampe laterali inclinate, cresta che sale verso il corpo, canale centrale incassato
    const CATCH = [[4,188],[30,186],[200,142],[272,136],[272,480],[200,474],[30,430],[4,428]];
    const catchTop = (x,z) => { const u = U(x), w = Math.abs(Vv(z)-308);
      const base = 6.9 + 3.0*Math.pow(cl(0,1,u/272), 1.2);
      const wo = lin([[0,120],[200,166],[272,172]], u), wr = 80 + .16*u;
      let t = base - (w>wr ? 2.2*cl(0,1,(w-wr)/(wo-wr))**1.3 : .5*cl(0,1,(wr-w)/(wr-46)));
      const wc = 46 + 52*cl(0,1,(u-185)/87);
      if(u<186 && w<46) t = 4.2;                          // canale
      else if(u>=186 && w<wc) t = Math.min(t, base-.9);   // faccia centrale della rampa
      return t/1000; };
    const csurf = solid(outline(CATCH, .0018), catchTop, () => -.004, B, {dT:chamfer(.0012,.0008), dB:roundDrop(.0008), step:.0004, stepB:.002});
    box(2,188,264,352,-.002,.0047,D);         // fondo scuro del canale
    box(86,180,268,348,.003,.0055,DS);        // piastrina metallica nel canale
    box(216,260,133,142,.002,.0072,B); box(216,260,474,483,.002,.0072,B);   // alette laterali
    skin([[212,148],[217,148],[217,468],[212,468]], .0002, csurf, -.0004, .00008, D, .00005);

    // finestra tra ganascia e corpo: fondo incassato scuro con foro quadro passante di 5 mm e due traversini
    const win = new THREE.Shape(); rshape(win, [[262,140],[426,140],[426,476],[262,476]], .0015);
    win.holes.push(rshape(new THREE.Path(), [[304,279],[362,279],[362,337],[304,337]], .0005));
    slab(win, -.0040, .0064, .0005, D);
    box(300,424,222,248,.002,.0076,D); box(300,424,368,394,.002,.0076,D);

    // mozzo dell'asse lungo Z: filetto, collare con flangia, gola, mozzo cilindrico con smusso, anello di spalla, collo svasato
    const cyl = (r0, r1, z0, z1, mat, seg=32) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    const zT = Zp(840);
    cyl(.0070, .0070, 0, zT, S);
    for(let z=.0010; z<zT-.0006; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0071, .00045, 4, 24), S); t.position.z = z; g.add(t); }
    cyl(.0073, .0073, zT, Zp(814), S, 40);     // collare
    cyl(.0076, .0080, Zp(814), Zp(811), S, 40); cyl(.0080, .0080, Zp(811), Zp(806), S, 40);   // flangia smussata
    cyl(.0068, .0068, Zp(806), Zp(798), D);    // gola scura sotto il mozzo
    const prof = [[.0001,Zp(800)],[.0098,Zp(800)],[.0112,Zp(793)],[.0117,Zp(785)],[.0117,Zp(700)],[.0113,Zp(696)],
      [.0101,Zp(695)],[.0101,Zp(684)],[.0093,Zp(681)],[.0087,Zp(670)],[.0087,Zp(650)],[.0089,Zp(630)],[.0092,Zp(616)],
      [.0095,Zp(606)],[.0001,Zp(606)]];
    const lathe = new THREE.LatheGeometry(prof.map(([r,z]) => new THREE.Vector2(r,z)), 48);
    lathe.rotateX(Math.PI/2); g.add(new THREE.Mesh(lathe, B));
    // guscio dell'asse sotto il corpo fino al lato esterno
    cyl(.0076, .0076, Zp(616), Zp(150), B);
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0076, 20, 10, 0, Math.PI*2, 0, Math.PI/2), B);
    end.rotation.x = Math.PI/2; end.position.z = Zp(150); g.add(end);

    attach(g, 'cleat', V(X(520), .0092, ZC));
    return g;
  }
};
