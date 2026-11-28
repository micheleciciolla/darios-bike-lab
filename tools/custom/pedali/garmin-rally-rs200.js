/* Garmin Rally RS200: corpo stile Kéo con naso ad arco largo e finestra passante ad arco, sottile in punta e spesso verso l'asse;
   piastra in acciaio con orecchie angolate e bordo posteriore a gradino, lobi di ritenuta dietro la piastra, ganascia posteriore
   a U (due bracci stretti, molle visibili al centro, scatola compatta con vite di tensione). Asse a gradini con boss nero.
   Origine sulla pedivella, pedale verso +Z, naso verso +X. Misure in mm prese dalla foto vista dall'alto (8,25 px/mm). */
CUSTOM['pedali/garmin-rally-rs200'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.5});
    const S = m.metal; S.color.set(0xb9b8b4); S.metalness = .8; S.roughness = .38;
    const mm = v => v/1000, ZC = 60.5;                 // mezzeria del corpo a 60,5 mm dalla pedivella
    // punti [x, w, r?]: x avanti, w di lato dalla mezzeria (+ verso l'esterno), r raggio dello spigolo
    // i punti sulla mezzeria si tengono solo se sono spigoli (keep), altrimenti stanno su un lato dritto e si tolgono
    const mirror = (half, keep) => half.filter(p=>keep||p[1]!==0).concat(half.slice().reverse().filter(p=>p[1]!==0).map(([x,w,r])=>[x,-w,r]));
    const flip = pts => pts.map(([x,w,r])=>[x,-w,r]).reverse();

    // percorso poligonale con spigoli raccordati (r in mm, per punto o di default)
    function rounded(path, pts, r0){
      const q = pts.map(([x,w])=>new THREE.Vector2(mm(x), -mm(ZC+w))), n = q.length;
      for(let i=0;i<n;i++){
        const a = q[(i+n-1)%n], b = q[i], c = q[(i+1)%n], r = mm(pts[i][2]!==undefined ? pts[i][2] : r0);
        const da = a.clone().sub(b), dc = c.clone().sub(b), ra = Math.min(r, da.length()*.45), rc = Math.min(r, dc.length()*.45);
        const p1 = b.clone().add(da.normalize().multiplyScalar(ra)), p2 = b.clone().add(dc.normalize().multiplyScalar(rc));
        if(i===0) path.moveTo(p1.x,p1.y); else path.lineTo(p1.x,p1.y);
        path.quadraticCurveTo(b.x,b.y,p2.x,p2.y);
      }
      path.closePath(); return path;
    }
    const shape = (pts, r, holes=[]) => { const sh = rounded(new THREE.Shape(), pts, r); holes.forEach(([h,hr])=>sh.holes.push(rounded(new THREE.Path(), h, hr))); return sh; };
    // estrusione lungo +Y fra fondo bot(x) e sommità top(x) (mm, funzioni lineari in x o numeri) con spigoli arrotondati
    function slab(sh, bot, top, bev, mat){
      const B0 = typeof bot==='number' ? ()=>bot : bot, T0 = typeof top==='number' ? ()=>top : top;
      const t = mm(Math.max(T0(50)-B0(50), T0(-50)-B0(-50))), bt = Math.min(mm(bev), t*.4);
      const geo = new THREE.ExtrudeGeometry(sh, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:mm(bev), bevelOffset:-mm(bev), bevelSegments:bev>1.5?3:1, curveSegments:6});
      geo.rotateX(-Math.PI/2); geo.translate(0, bt, 0);
      const p = geo.attributes.position;
      for(let i=0;i<p.count;i++){ const x = p.getX(i)*1000, f = p.getY(i)/t, b0 = mm(B0(x)), b1 = mm(T0(x)); p.setY(i, b0 + f*(b1-b0)); }
      geo.computeVertexNormals();
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    const cylY = (r0, r1, h, x, y, w, mat, seg=20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(mm(r1), mm(r0), mm(h), seg), mat); c.position.set(mm(x), mm(y)+mm(h)/2, mm(ZC+w)); g.add(c); return c; };

    // corpo anteriore: naso ad arco largo (45 mm a 13 mm dalla punta), fianchi quasi dritti fino all'asse;
    // finestra ad arco (24 mm in alto, 34 alla base) con bordo costante di ~9 mm, fino alla piastra
    const OUT = mirror([[48,0],[47.5,7,3],[46,12,3],[43.5,16,3],[40,19.5,3],[35,22.5,4],[25,25.8,6],[14,29.5,6],[5,31.5,4],[5,0]]);
    const WIN = mirror([[39.5,0],[39.2,6,3],[38,10.5,3],[35.5,13.3,3],[29,15,4],[20,16.2,4],[11,17.2,1.5],[11,0]]);
    // spessore 8 mm in punta, ~17 mm davanti alla piastra: sommità e fondo inclinati
    const topA = x => 2.5 + (48-x)*.153, botA = x => -5.5 - (48-x)*.095;
    slab(shape(OUT, 3, [[WIN,3]]), botA, topA, 2.4, B);
    // corpo sotto la piastra con la fascia dietro il gradino
    slab(shape(mirror([[12,0],[12,31.5,3],[-10.5,31.5,3],[-10.5,0]]), 2), -9.6, 8, 1.4, B);
    // lobi di ritenuta dietro la piastra, un poco più alti
    const LOBE = [[-3,31.5,2],[-3,17.5,1],[-7.8,12.8,1],[-7.8,9.5,1.5],[-17,9.5,2.5],[-17,28.5,3.5],[-14,31.5,3]];
    [LOBE, flip(LOBE)].forEach(p=>slab(shape(p, 1), -9, 10.8, 1.6, B));

    // piastra in acciaio: orecchie angolate davanti ai lati, bordo posteriore alto alle estremità e centro 4 mm più indietro
    const PLATE = mirror([[8.5,0],[8.5,19,1.5],[11.5,22,1],[13.5,23.5,1.2],[13.5,27.3,1],[10.3,30.5,1],[-2.5,30.5,1],[-4.5,28.5,1],[-4.5,17,1],[-8.5,13,1],[-8.5,0]]);
    slab(shape(PLATE, 1), 7.5, 9.8, .5, S);
    // tre viti a croce: due sulle orecchie, una sulla parte bassa centrale
    [[6.3,-26],[6.3,26],[-4.8,0]].forEach(([x,w])=>{
      cylY(2.1, 1.9, .6, x, 9.8, w, S, 16);
      [0, Math.PI/2].forEach(a=>{ const c = new THREE.Mesh(new THREE.BoxGeometry(mm(2.6), mm(.4), mm(.5)), m.dark); c.position.set(mm(x), mm(10.45), mm(ZC+w)); c.rotation.y = a; g.add(c); });
    });

    // ganascia posteriore a U: perno sotto i lobi, due bracci larghi 8 mm, fessure aperte verso i fianchi del corpo
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(mm(1.2), mm(1.2), mm(58), 10), S); pin.rotation.x = Math.PI/2; pin.position.set(mm(-13), mm(-3), mm(ZC)); g.add(pin);
    const armTop = x => 7.2 + (x+10)*.06;
    [[-1],[1]].forEach(([sd])=>slab(shape([[-10,sd*12],[-10,sd*20],[-27,sd*20],[-27,sd*12]], 1), -6.5, armTop, 1, B));
    // fondo scuro fra i bracci con due molle lungo X e linguetta centrale
    slab(shape([[-9.5,-12],[-9.5,12],[-27,12],[-27,-12]], .5), -7, -3, .3, m.dark);
    [-7,7].forEach(w=>{
      const pts = []; for(let i=0;i<=84;i++){ const a = i/84*7*Math.PI*2; pts.push(V(mm(-12 - i/84*14), mm(-.5 + 2.6*Math.sin(a)), mm(ZC + w + 2.6*Math.cos(a)))); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, mm(.55), 5), S));
    });
    slab(shape(mirror([[-11,0],[-11,3,1],[-27,3,1],[-27,0]]), 1), -6, 3.5, .8, B);

    // scatola compatta (42 x 16 mm) con retro convesso
    const blockTop = x => 6.3 + (x+25)*.09;
    const BLOCK = mirror([[-25,0],[-25,21,3],[-37,21,4],[-40.5,15.5,5],[-41.5,0]], true);
    slab(shape(BLOCK, 2), -8, blockTop, 2.6, B);
    // due cuscinetti più scuri ai lati della costola centrale
    const PAD = [[-27.5,6.5,1.5],[-27.5,18,2],[-36,18,3],[-39,13,3],[-39.6,6.5,1.5]];
    [PAD, flip(PAD)].forEach(p=>slab(shape(p, 1), -2, x=>blockTop(x)+.4, .4, m.dark));
    // costola centrale con tacca a V sul retro e sede della vite di tensione al centro della scatola
    const RIB = mirror([[-26.5,0],[-26.5,3,1],[-29,5,1.5],[-40,5,1.5],[-41.6,3.4,1],[-39.8,0,.3]], true);
    slab(shape(RIB, 1, [[[[-31,-2.7],[-31,2.7],[-36.4,2.7],[-36.4,-2.7]], 2.6]]), -2, x=>blockTop(x)+1.4, .6, B);
    // vite di tensione a brugola nella sede
    const sx = -33.7, sy = blockTop(sx);
    cylY(2.4, 2.4, 1.6, sx, sy-.4, 0, m.grey, 20);
    const sock = cylY(1.25, 1.25, .5, sx, sy+.9, 0, m.dark, 6); sock.rotation.y = Math.PI/6;

    // asse a gradini lungo Z (mm dalla pedivella): filetto 9/16", flangia, spalla, collo conico, collare, boss nero sul corpo
    const cyl = (r0, r1, z0, z1, mat, seg=28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(mm(r1), mm(r0), mm(z1-z0), seg), mat);
      c.rotation.x = Math.PI/2; c.position.z = mm(z0+z1)/2; g.add(c); return c; };
    cyl(6.6, 6.6, -3, 9, S);
    for(let z=-2.4; z<8.6; z+=1.27){ const t = new THREE.Mesh(new THREE.TorusGeometry(mm(6.9), mm(.45), 4, 24), S); t.position.z = mm(z); g.add(t); }
    cyl(9.5, 9.5, 9, 12.5, S, 36);
    cyl(8, 8, 12.5, 14, S);
    cyl(8, 6, 14, 19.5, S);
    cyl(6.8, 9, 19.5, 23, S, 36);
    cyl(9, 9.4, 23, 24, S, 36);
    cyl(10, 10, 24, 30, m.dark, 36);
    // guscio dell'asse sotto il corpo (contiene il misuratore), fino quasi al bordo esterno
    cyl(8.8, 8.8, 30, 82, B);
    const end = new THREE.Mesh(new THREE.SphereGeometry(mm(8.8), 20, 10, 0, Math.PI*2, 0, Math.PI/2), B); end.rotation.x = Math.PI/2; end.position.z = mm(82); g.add(end);

    // niente coordinate UV (nessuna texture): file più leggero
    g.traverse(o=>{ if(o.isMesh) o.geometry.deleteAttribute("uv"); });
    attach(g, 'cleat', V(mm(4), mm(9.8), mm(ZC)));
    return g;
  }
};
