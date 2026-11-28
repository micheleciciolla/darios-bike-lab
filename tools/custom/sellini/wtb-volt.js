/* WTB Volt: sellino 265 x 142 mm. Naso stretto quasi parallelo (~32-43 mm) con punta tonda, svasatura concava
   verso le ali posteriori, bordo posteriore convesso; imbottitura che avvolge il bordo e un canale centrale leggero. */
CUSTOM['sellini/wtb-volt'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.65});
    const L = .265, xt = L/2, xr = -L/2, RW = .071;

    // mezza larghezza misurata sulla foto (x da -0.1194 a +0.1189, passo L/40), scalata a 142 mm
    const W = [.1177,.1290,.1365,.1421,.1449,.1463,.1459,.1435,.1398,.1341,.1276,.1196,.1098,.1013,.0933,.0868,.0797,
      .0741,.0689,.0638,.0596,.0563,.0530,.0507,.0483,.0474,.0455,.0455,.0446,.0441,.0436,.0427,.0417,.0408,.0385,.0366,.0328]
      .map(w=>w*.5*(.142/.1463));
    const x0 = xr+2*L/40, dx = L/40, xa = x0, xb = x0+(W.length-1)*dx;
    const tab = x=>{ const f=(x-x0)/dx, i=Math.max(0,Math.min(W.length-2,Math.floor(f))), u=f-i;
      const p0=W[Math.max(0,i-1)], p1=W[i], p2=W[i+1], p3=W[Math.min(W.length-1,i+2)];   // Catmull-Rom
      return .5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u); };
    let rt = W[W.length-1]; for(let k=0;k<6;k++) rt = tab(xt-rt);   // raggio della punta tonda, raccordato
    const hw = x=>{
      if(x >= xt-rt){ const d=(x-(xt-rt))/rt; return rt*Math.sqrt(Math.max(0,1-d*d)); }
      if(x < xa){ const d=(xa-x)/(xa-xr); return W[0]*Math.sqrt(Math.max(0,1-d*d)); }   // bordo posteriore ellittico
      return tab(x);
    };
    // profilo laterale: coda appena rialzata, naso che scende leggermente
    const ylong = x=> (x<-.08? 7*(-.08-x)*(-.08-x) : 0) - (x>.04? 1.1*(x-.04)*(x-.04) : 0);
    // chiusura arrotondata alle estremità anche in vista laterale
    const endF = x=>{ let f=1;
      if(x > xt-.014){ const d=(x-(xt-.014))/.014; f=Math.sqrt(Math.max(0,1-d*d)); }
      if(x < xr+.009){ const d=(xr+.009-x)/.009; f=Math.sqrt(Math.max(0,1-d*d)); }
      return f; };
    const thick = x=> .017 + .013*Math.pow(Math.min(1,hw(x)/RW), .9);       // 17 mm al naso, 30 mm dietro
    const kz = x=> 1.2 + 2.3*Math.min(1,hw(x)/RW);                          // caduta laterale, più forte sulle ali
    const chan = (x,z)=>{ if(x<-.125||x>.045) return 0;
      const fx = x>.015? (.045-x)/.03 : x<-.11? (x+.125)/.015 : 1;
      return .002*fx*Math.exp(-(z/.006)*(z/.006)); };
    const yb = x=> -.004 + ylong(x);

    // stazioni lungo X, più fitte agli estremi
    const NX = 110, NV = 40, xs = [];
    for(let i=0;i<=NX;i++){ const u=i/NX, c=(1-Math.cos(Math.PI*u))/2; xs.push(xr+(xt-xr)*(.45*u+.55*c)); }
    const vs = []; for(let j=0;j<=NV;j++) vs.push(Math.sin(Math.PI/2*(2*j/NV-1)));   // fitte sui bordi
    const sheet = (top, mat)=>{
      const pos=[], idx=[];
      xs.forEach(x=>{ const w=hw(x), e=endF(x), T=thick(x)*e, b=yb(x);
        vs.forEach(v=>{ const z=w*v, r=Math.pow(Math.max(0,1-Math.pow(Math.abs(v),3.2)), 1/2.6);
          const y = top ? b + Math.max(.002, T - kz(x)*z*z*e - chan(x,z))*r : b - .005*e*r;
          pos.push(x, y, z); }); });
      for(let i=0;i<NX;i++) for(let j=0;j<NV;j++){ const a=i*(NV+1)+j, c=a+NV+1;
        if(top) idx.push(a,a+1,c, a+1,c+1,c); else idx.push(a,c,a+1, a+1,c,c+1); }
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      geo.setIndex(idx); geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
    };
    g.add(sheet(true, C));
    g.add(sheet(false, m.dark));

    // binari 7 mm: entrano nel guscio sotto il naso e sotto le ali posteriori
    [-1,1].forEach(sd=>g.add(curve([V(.112,yb(.112)-.003,sd*.006),V(.085,-.014,sd*.014),V(.045,-.029,sd*.021),
      V(0,-.032,sd*.0215),V(-.05,-.03,sd*.0225),V(-.085,-.017,sd*.03),V(-.103,yb(-.103)-.004,sd*.037)],.0035,m.dark)));
    const plug=new THREE.Mesh(new THREE.BoxGeometry(.03,.008,.022), m.dark); plug.position.set(.108,yb(.108)-.006,0); g.add(plug);
    const cl=new THREE.Mesh(new THREE.BoxGeometry(.04,.018,.052), m.metal); cl.position.set(-.01,-.032,0); g.add(cl);
    return g;
  }
};
