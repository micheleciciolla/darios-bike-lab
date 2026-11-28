/* Specialized Power Pro 143: naso corto 240 x 143 mm, coda sfaccettata, naso squadrato da 31 mm, canale a goccia appuntita
   con smusso ribassato e fondo in carbonio nel naso, due pieghe a V sulla coda, binari da 7 mm. Origine = morsetto dei binari. */
CUSTOM['sellini/specialized-power-pro'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.62});
    const SH = new THREE.MeshStandardMaterial({name:'scocca', color:0x232323, metalness:.25, roughness:.5});

    // interpolazione monotona (PCHIP) su una tabella [x, y]
    const pchip = tab=>{
      const n=tab.length, xs=tab.map(p=>p[0]), ys=tab.map(p=>p[1]), d=[], mm=[];
      for(let i=0;i<n-1;i++) d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
      for(let i=0;i<n;i++) mm.push(i===0? d[0] : i===n-1? d[n-2] : d[i-1]*d[i]>0? 2*d[i-1]*d[i]/(d[i-1]+d[i]) : 0);
      return x=>{ if(x<=xs[0]) return ys[0]; if(x>=xs[n-1]) return ys[n-1];
        let i=0; while(x>xs[i+1]) i++;
        const h=xs[i+1]-xs[i], t=(x-xs[i])/h, t2=t*t, t3=t2*t;
        return (2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*mm[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*mm[i+1]; };
    };
    const sstep=(a,b,v)=>{ const t=Math.min(1,Math.max(0,(v-a)/(b-a))); return t*t*(3-2*t); };
    const X0=-.12, X1=.12;

    // pianta (dalla foto): coda corta e convessa, smussi diritti fino al massimo di 144 mm a x=-0,05, naso squadrato da 31 mm
    const hw = pchip([[-.12,.0045],[-.1197,.010],[-.119,.016],[-.1178,.0225],[-.1162,.029],[-.1145,.0335],[-.1125,.0362],
      [-.105,.0420],[-.095,.0498],[-.085,.0577],[-.075,.0650],[-.066,.0693],[-.058,.0714],[-.050,.0722],[-.044,.0719],[-.037,.0702],
      [-.030,.0668],[-.024,.0634],[-.018,.0596],[-.012,.0552],[-.006,.0508],[0,.0466],[.0062,.0424],[.0121,.0385],[.018,.0354],[.0239,.0327],[.0298,.0303],
      [.0357,.0284],[.0416,.0269],[.0476,.0251],[.0535,.0237],[.0594,.0226],[.0653,.0216],[.0712,.0206],[.0771,.0198],[.083,.0191],
      [.089,.0184],[.095,.0177],[.101,.0168],[.107,.0158],[.111,.0151],[.114,.0140],[.1165,.0122],[.1185,.0096],[.1195,.0072],[.12,.0042]]);
    // spessore visibile del bordo, quota del piano (coda rialzata, leggero avvallamento a 0,35-0,45 L), bombatura trasversale
    const th = pchip([[-.12,.0115],[-.06,.0112],[0,.0105],[.06,.0100],[.12,.0098]]);
    const y0 = pchip([[-.12,.0262],[-.105,.0256],[-.09,.0240],[-.07,.0214],[-.05,.0188],[-.03,.0172],[-.015,.0168],[0,.0170],
      [.03,.0178],[.06,.0190],[.09,.0200],[.12,.0202]]);
    const crown = pchip([[-.12,.9],[-.03,1.0],[.02,2.0],[.06,4.0],[.12,5.0]]);
    const yBase = (x,z)=> y0(x) - crown(x)*z*z;
    // la imbottitura scende sui fianchi negli ultimi ~18 mm prima del bordo
    const roll = (x,z)=>{ const t=sstep(hw(x)-.018, hw(x), z); return .0025*t*t; };
    // due pieghe a V: dagli spigoli posteriori agli spigoli della coda tronca del canale; il pannello di coda è più basso
    const CA=[-.1125,.0362], CB=[-.057,.003], cdx=CB[0]-CA[0], cdz=CB[1]-CA[1], cL=Math.hypot(cdx,cdz);
    const yTop = (x,z)=>{ const dd=((x-CA[0])*cdz-(Math.abs(z)-CA[1])*cdx)/cL;
      return yBase(x,z) - roll(x,z) - .0028*sstep(-.002,.004,dd) + .0006*Math.exp(-Math.pow(dd/.0015,2)); };

    // canale: bordo esterno a goccia (coda a punta arrotondata da -0,058, massimo a -0,02, fine tonda a +0,100),
    // smusso ribassato di 3-10 mm verso il foro passante (-0,0435..+0,072), poi fondo in carbonio fino alla punta
    const XO0=-.058, XI0=-.0435, XR=.072, XO1=.100, BD=.005;
    // estremi arrotondati: la mezza larghezza va a zero con un profilo a quarto di ellisse
    const capE = (x,a,ra,b,rb)=> x<a+ra ? Math.sqrt(Math.max(0,1-((a+ra-x)/ra)**2)) : x>b-rb ? Math.sqrt(Math.max(0,1-((x-b+rb)/rb)**2)) : 1;
    const hoTab = pchip([[-.058,.0030],[-.054,.0060],[-.050,.0090],[-.045,.0117],[-.038,.0138],[-.030,.0152],[-.020,.0159],
      [-.010,.0158],[.005,.0150],[.02,.0138],[.035,.0125],[.05,.0110],[.065,.0095],[.075,.0084],[.085,.0072],[.092,.0062],[.100,.0050]]);
    const ho = x=> x<XO0 || x>XO1 ? 0 : hoTab(x)*capE(x,XO0,.0035,XO1,.0055);
    const hiTab = pchip([[-.0435,.0020],[-.040,.0042],[-.036,.0065],[-.030,.0090],[-.024,.0109],[-.018,.0122],[-.012,.0127],
      [-.006,.0126],[.005,.0119],[.02,.0107],[.035,.0095],[.05,.0082],[.062,.0071],[.072,.0060]]);
    const hi = x=> x<XI0 || x>XR ? 0 : hiTab(x)*capE(x,XI0,.004,XR,.006);
    const dep = x=> BD - .003*(x-XR)/(XO1-XR);
    const ends = x=>{ const rt=.008, rn=.008; let e=1;
      if(x<X0+rt) e=Math.min(e, Math.sqrt(Math.max(0,1-((X0+rt-x)/rt)**2)));
      if(x>X1-rn) e=Math.min(e, Math.sqrt(Math.max(0,1-((x-X1+rn)/rn)**2)));
      return e; };

    // sezione di metà sella (z >= 0): strisce con lo stesso numero di punti in ogni stazione
    const NI=4, NT=22, NO=8, NB=5, NBT=12, NW=3, NF=4, NV=6;
    const sec = x=>{
      const H=hw(x), T=th(x), o=ho(x), h=hi(x);
      const mode = o<=0? 'closed' : x<XI0? 'ramp' : x<XR? 'through' : 'recess';
      const ri = o>0 ? Math.min(.0015, o*.3) : 0;
      const zbIn = mode==='through'? h : 0;
      const rb = Math.max(0, Math.min(.003, T*.25, (H-zbIn)*.3));
      const ro = Math.max(0, Math.min(.0075, T-rb-.0008, (H-o-ri)*.85));
      const zi=o+ri, yi=yTop(x,zi), ze=H-ro, ye=yTop(x,ze), ybe=ye-T;
      const ybot = z=> ybe + (yBase(x,z)-yBase(x,H-rb));
      const yfl = yBase(x,0)-(mode==='recess'? dep(x) : 0);
      const TOP=[], BOT=[], WALL=[], FLOOR=[], BEV=[];
      for(let k=0;k<NI;k++){ const a=Math.PI-(Math.PI/2)*k/NI; TOP.push([zi+ri*Math.cos(a), yi-ri+ri*Math.sin(a)]); }
      for(let k=0;k<NT;k++){ const z=zi+(ze-zi)*k/(NT-1); TOP.push([z, yTop(x,z)]); }
      for(let k=1;k<=NO;k++){ const a=(Math.PI/2)*(1-k/NO); TOP.push([ze+ro*Math.cos(a), ye-ro+ro*Math.sin(a)]); }
      TOP.push([H, ybe+rb]);
      for(let k=0;k<NB;k++){ const a=-(Math.PI/2)*k/(NB-1); BOT.push([H-rb+rb*Math.cos(a), ybe+rb+rb*Math.sin(a)]); }
      for(let k=1;k<=NBT;k++){ const z=(H-rb)+(zbIn-(H-rb))*k/NBT; BOT.push([z, ybot(z)]); }
      // smusso: dal bordo arrotondato dell'imbottitura verso il foro (o verso il fondo nel naso)
      const yo=yi-ri, ytop0=yTop(x,o);
      let zin=0, ybev=yo;
      if(mode==='through'){ zin=h; ybev=ytop0-BD; }
      else if(mode==='ramp'){ ybev=Math.min(yo, ytop0-ri-(BD-ri)*sstep(XO0,XI0,x)); }
      else if(mode==='recess'){ zin=Math.max(0,o-.0012); ybev=yfl; }
      for(let k=0;k<NV;k++){ const u=k/(NV-1), f=u*(1.35-.35*u);
        BEV.push(mode==='closed'? [0, yTop(x,0)] : [o+(zin-o)*u, yo+(ybev-yo)*f]); }
      for(let k=0;k<NW;k++) WALL.push(mode==='through'? [h, ybot(h)+(ybev-ybot(h))*k/(NW-1)] : mode==='recess'? [zin,yfl] : [0, ybot(0)+(ybev-ybot(0))*k/(NW-1)]);
      for(let k=0;k<NF;k++) FLOOR.push(mode==='recess'? [zin*k/(NF-1), yfl] : mode==='through'? [h, ybot(h)] : [0, ybot(0)]);
      const e=ends(x), ym=ye-T/2, sq=p=>[p[0], ym+(p[1]-ym)*e];
      return {TOP:TOP.map(sq), BOT:BOT.map(sq), WALL:WALL.map(sq), FLOOR:FLOOR.map(sq), BEV:BEV.reverse().map(sq), h, ybev, ybot};
    };

    // stazioni lungo la sella, con stazioni dedicate agli estremi del canale e del foro
    let xs=[]; for(let x=X0;x<=X1+1e-9;x+=.0016) xs.push(Math.min(X1,x));
    const keys=[X0,X1,X0+.0003,X0+.0008,X1-.0003,X1-.0008,XO0-.0001,XO0+.0001,XI0-.0001,XI0+.0001,XR-.0001,XR+.0001,XO1-.0002,XO1];
    xs = xs.filter(x=>keys.every(k=>Math.abs(x-k)>.0004)).concat(keys).sort((a,b)=>a-b);
    const S = xs.map(sec);

    // loft di una striscia per i due lati; i lati sono speculari, quindi l'ordine dei triangoli si inverte
    const acc = {}; const add=(mat,key)=>{
      const a = acc[mat.name] || (acc[mat.name]={mat, pos:[], idx:[]});
      [1,-1].forEach(sd=>{
        const M=S[0][key].length, base=a.pos.length/3;
        xs.forEach((x,i)=> S[i][key].forEach(p=>a.pos.push(x, p[1], sd*p[0])));
        for(let i=0;i<xs.length-1;i++) for(let k=0;k<M-1;k++){
          const p=base+i*M+k, q=p+1, r=p+M, t=r+1;
          if(sd>0) a.idx.push(p,q,r, q,t,r); else a.idx.push(p,r,q, q,r,t);
        }
      });
    };
    const LIP = new THREE.MeshStandardMaterial({name:'bordo_canale', color:0x3c3c3c, metalness:.45, roughness:.38});
    add(C,'TOP'); add(LIP,'BEV'); add(SH,'WALL'); add(SH,'BOT'); add(SH,'FLOOR');
    // tappi alle due estremità del foro passante (quasi nulli, chiudono il taglio)
    [XI0+.0001, XR-.0001].forEach(xc=>{
      const sc=sec(xc), a=acc[SH.name], base=a.pos.length/3, N=8;
      for(let k=0;k<=N;k++){ const z=-sc.h+2*sc.h*k/N; a.pos.push(xc, sc.ybot(Math.abs(z)), z, xc, sc.ybev, z); }
      for(let k=0;k<N;k++){ const p=base+2*k; a.idx.push(p,p+2,p+1, p+1,p+2,p+3, p,p+1,p+2, p+1,p+3,p+2); }
    });
    Object.values(acc).forEach(a=>{
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(a.pos,3)); geo.setIndex(a.idx); geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, a.mat));
    });

    // binari tondi da 7 mm: paralleli a +-22 mm sul morsetto, aperti a +-35 mm in coda, uniti sotto il naso
    const RY=-.031;
    [-1,1].forEach(sd=>{
      const pts=[V(.101,.007,sd*.0025),V(.090,.002,sd*.0062),V(.068,-.015,sd*.0145),V(.048,-.027,sd*.0205),V(.035,RY,sd*.022),
        V(0,RY,sd*.022),V(-.035,RY,sd*.022),V(-.050,-.028,sd*.025),V(-.072,-.016,sd*.0305),V(-.088,-.003,sd*.0340),V(-.097,.007,sd*.035)];
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),90,.0035,10,false), m.metal));
      // presa del binario sotto la coda
      const sock=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0065,.008,14), SH); sock.position.set(-.097,.009,sd*.035); g.add(sock);
    });
    // attacco dei binari sotto il naso, nascosto dalla scocca
    const nm=new THREE.Mesh(new THREE.CylinderGeometry(.007,.008,.007,16), SH); nm.position.set(.100,.0095,0); g.add(nm);
    return g;
  }
};
