/* 작은 3차원 연기·불 셈. 불꽃놀이 그림책(플립북)을 만들 때만 쓴다 */
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <omp.h>
typedef float F;static int X,Y,Z,N;static F*u,*v,*w,*d,*T,*a,*b,*p,*q,*dv,*t1,*t2,*t3;
#define I(x,y,z) ((z)*Y*X+(y)*X+(x))
static F tri(const F*f,F x,F y,F z){x=x<0?0:x>X-1.001f?X-1.001f:x;y=y<0?0:y>Y-1.001f?Y-1.001f:y;z=z<0?0:z>Z-1.001f?Z-1.001f:z;int i=x,j=y,k=z;x-=i;y-=j;z-=k;const F*g=f+I(i,j,k);F c0=(g[0]*(1-x)+g[1]*x)*(1-y)+(g[X]*(1-x)+g[X+1]*x)*y;g+=X*Y;F c1=(g[0]*(1-x)+g[1]*x)*(1-y)+(g[X]*(1-x)+g[X+1]*x)*y;return c0*(1-z)+c1*z;}
static unsigned hs(int x,int y,int z,int s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static F vn(F x,F y,F z,int s){int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);F r=0;for(int c=0;c<8;c++){F g=(hs(i+(c&1),j+((c>>1)&1),k+(c>>2),s)&0xffff)/65535.f;r+=g*((c&1)?x:1-x)*((c&2)?y:1-y)*((c&4)?z:1-z);}return r;}
static F fb(F x,F y,F z,int s){return vn(x,y,z,s)*.55f+vn(x*2.1f,y*2.1f,z*2.1f,s+1)*.28f+vn(x*4.3f,y*4.3f,z*4.3f,s+2)*.17f;}
static void adv(F**f,F**t,F h){F*s=*f,*o=*t;
#pragma omp parallel for
 for(int k=0;k<Z;k++)for(int j=0;j<Y;j++)for(int i=0;i<X;i++){int c=I(i,j,k);F x=i-h*u[c],y=j-h*v[c],z=k-h*w[c];/* 중간점으로 한 번 더 */F mx=i-h*.5f*u[c],my=j-h*.5f*v[c],mz=k-h*.5f*w[c];x=i-h*tri(u,mx,my,mz);y=j-h*tri(v,mx,my,mz);z=k-h*tri(w,mx,my,mz);o[c]=tri(s,x,y,z);}
 *f=o;*t=s;}
static void proj(int it,const F*src){
#pragma omp parallel for
 for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++)for(int i=1;i<X-1;i++){int c=I(i,j,k);dv[c]=-.5f*(u[c+1]-u[c-1]+v[c+X]-v[c-X]+w[c+X*Y]-w[c-X*Y])+(src?src[c]:0);}
 for(int t=0;t<it;t++){
#pragma omp parallel for
  for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++)for(int i=1;i<X-1;i++){int c=I(i,j,k);q[c]=(p[c-1]+p[c+1]+p[c-X]+p[c+X]+p[c-X*Y]+p[c+X*Y]+dv[c])*(1/6.f);}
  F*s=p;p=q;q=s;/* 바닥은 막혀 있다 */
  for(int k=0;k<Z;k++)for(int i=0;i<X;i++)p[I(i,0,k)]=p[I(i,1,k)];}
#pragma omp parallel for
 for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++)for(int i=1;i<X-1;i++){int c=I(i,j,k);u[c]-=.5f*(p[c+1]-p[c-1]);v[c]-=.5f*(p[c+X]-p[c-X]);w[c]-=.5f*(p[c+X*Y]-p[c-X*Y]);}
 for(int k=0;k<Z;k++)for(int i=0;i<X;i++){if(v[I(i,0,k)]<0)v[I(i,0,k)]=0;}}
static void vort(F e){F*cx=t1,*cy=t2,*cz=t3;
#pragma omp parallel for
 for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++)for(int i=1;i<X-1;i++){int c=I(i,j,k),A=X*Y;cx[c]=.5f*(w[c+X]-w[c-X]-v[c+A]+v[c-A]);cy[c]=.5f*(u[c+A]-u[c-A]-w[c+1]+w[c-1]);cz[c]=.5f*(v[c+1]-v[c-1]-u[c+X]+u[c-X]);b[c]=sqrtf(cx[c]*cx[c]+cy[c]*cy[c]+cz[c]*cz[c]);}
#pragma omp parallel for
 for(int k=2;k<Z-2;k++)for(int j=2;j<Y-2;j++)for(int i=2;i<X-2;i++){int c=I(i,j,k),A=X*Y;F gx=b[c+1]-b[c-1],gy=b[c+X]-b[c-X],gz=b[c+A]-b[c-A],l=1/(sqrtf(gx*gx+gy*gy+gz*gz)+1e-5f);gx*=l;gy*=l;gz*=l;u[c]+=e*(gy*cz[c]-gz*cy[c]);v[c]+=e*(gz*cx[c]-gx*cz[c]);w[c]+=e*(gx*cy[c]-gy*cx[c]);}}
/* 그림: 오른쪽빛 왼쪽빛 위빛 알파 불빛 */
static void draw(F*out,int W,int H,F k,F kl,F x0,F x1,F y0,F y1){F*L=t1,*R=t2,*U=t3;
#pragma omp parallel for
 for(int z=0;z<Z;z++){for(int y=0;y<Y;y++){F s=0;for(int x=0;x<X;x++){int c=I(x,y,z);s=s*.985f+d[c];L[c]=s;}s=0;for(int x=X-1;x>=0;x--){int c=I(x,y,z);s=s*.985f+d[c];R[c]=s;}}for(int x=0;x<X;x++){F s=0;for(int y=Y-1;y>=0;y--){int c=I(x,y,z);s=s*.985f+d[c];U[c]=s;}}}
#pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){F r[5]={0,0,0,0,0};for(int s=0;s<4;s++){F x=x0+(x1-x0)*(i+.25f+.5f*(s&1))/W,y=y0+(y1-y0)*(H-1-j+.25f+.5f*(s>>1))/H,tr=1,e=0,l=0,rr=0,up=0;for(int z=Z-2;z>=1;z--){F D=tri(d,x,y,z);F Te=tri(T,x,y,z);if(D<.002f&&Te<.02f)continue;F al=1-expf(-D*k);F ll=expf(-kl*tri(L,x,y,z)),lr=expf(-kl*tri(R,x,y,z)),lu=expf(-kl*tri(U,x,y,z));l+=tr*al*(ll*.8f+.2f*expf(-kl*.25f*tri(L,x,y,z)));rr+=tr*al*(lr*.8f+.2f*expf(-kl*.25f*tri(R,x,y,z)));up+=tr*al*(lu*.8f+.2f*expf(-kl*.25f*tri(U,x,y,z)));F q=Te;e+=tr*q*q*q*.10f;tr*=1-al;if(tr<.004f)break;}F A=1-tr,n=A>1e-3f?1/A:0;r[0]+=rr*n;r[1]+=l*n;r[2]+=up*n;r[3]+=A;r[4]+=e;}for(int c=0;c<5;c++)out[(j*W+i)*5+c]=r[c]*.25f;}}
/* kind 0 연기 뭉치, 1 폭발, 2 불길 */
void run(int kind,int nx,int ny,int nz,int warm,int frames,int sub,F*out,int W,int H,int seed){X=nx;Y=ny;Z=nz;N=X*Y*Z;F**al[]={&u,&v,&w,&d,&T,&a,&b,&p,&q,&dv,&t1,&t2,&t3};for(int i=0;i<13;i++)*al[i]=calloc(N,4);F cx=X*.5f,cz=Z*.5f;F*src=calloc(N,4);
 if(kind<2){F cy=kind?Y*.13f:Y*.40f,R=kind?X*.115f:X*.25f;for(int k=0;k<Z;k++)for(int j=0;j<Y;j++)for(int i=0;i<X;i++){int c=I(i,j,k);F x=(i-cx)/R,y=(j-cy)/R,z=(k-cz)/R,r=sqrtf(x*x+y*y+z*z),n=fb(i*.07f,j*.07f,k*.07f,seed),m=fb(i*.032f+9,j*.032f,k*.032f,seed+5);F e=r-(.55f+1.1f*(n-.5f)+1.3f*(m-.4f));F s=e<0?1:e>.28f?0:1-e/.28f;if(kind==0){d[c]=s*(.7f+.7f*n);T[c]=s*.30f;F g=(m-.5f)*2;{F a1=fb(i*.055f+31,j*.055f,k*.055f,seed+21)-.5f,a2=fb(i*.055f,j*.055f+17,k*.055f,seed+22)-.5f,a3=fb(i*.055f,j*.055f,k*.055f+23,seed+23)-.5f;F w0=r<1.6f?1:0;u[c]=(x*.55f*s+a1*5.5f)*w0;v[c]=(y*.40f*s+a2*5.5f+.35f)*w0;w[c]=(z*.55f*s+a3*5.5f)*w0;}}else{d[c]=s*.5f;T[c]=s*(1.5f+n);F q=s*(2.2f+3.5f*n);u[c]=x*q*1.1f;v[c]=(y+.75f)*q*1.35f;w[c]=z*q*1.1f;src[c]=s*(.5f+n)*.28f;}}}
 if(kind==3){srand(seed);}
#define RN (rand()/(F)RAND_MAX)
 enum{M=900};static F cp[M][3],cv[M][3],cr[M],cq[M];if(kind==3)for(int m=0;m<M;m++){int big=m<34,mid=m<150;F az=RN*6.2832f,t=big?powf(RN,1.2f)*.36f:powf(RN,.8f)*.60f,sp=(big?.72f+.28f*RN:mid?.55f+.5f*RN:.35f+.75f*RN)*(1-.55f*t)*Y*.0385f;cp[m][0]=cx+(RN-.5f)*X*.07f;cp[m][2]=cz+(RN-.5f)*Z*.07f;cp[m][1]=1;cv[m][0]=cosf(az)*sinf(t)*sp;cv[m][2]=sinf(az)*sinf(t)*sp;cv[m][1]=cosf(t)*sp;cr[m]=big?2.2f+3.0f*RN:mid?1.5f+1.2f*RN:.8f+.6f*RN;cq[m]=big?.6f+.5f*RN:mid?.8f:.55f;}
 int tot=warm+frames*sub,f=0;for(int s=0;s<tot;s++){F h=1;
  if(kind==2){F ph=s*.05f;
#pragma omp parallel for
   for(int k=0;k<Z;k++)for(int j=0;j<Y*.10f;j++)for(int i=0;i<X;i++){F x=(i-cx)/(X*.30f),z=(k-cz)/(Z*.30f),r=x*x+z*z;if(r>1.2f)continue;F n=fb(i*.10f,j*.12f-ph*1.2f,k*.10f+ph*.6f,seed);F bl=vn(i*.045f,ph*1.6f,k*.045f,seed+31);F m=(1.10f-r)*(n*3.4f-1.25f)*(bl*2.2f-.35f);if(m<=0)continue;int c=I(i,j,k);if(m>1)m=1;T[c]=fmaxf(T[c],m*1.45f);d[c]=fmaxf(d[c],m*.10f);v[c]+=m*.10f;u[c]+=(vn(i*.06f,ph*2,k*.06f,seed+9)-.5f)*.35f;w[c]+=(vn(i*.06f,ph*2,k*.06f,seed+11)-.5f)*.35f;}}
  if(kind==3){for(int m=0;m<M;m++){for(int g=0;g<3;g++){for(int c=0;c<3;c++)cp[m][c]+=cv[m][c]/3;}cv[m][1]-=Y*.00062f;for(int c=0;c<3;c++)cv[m][c]*=.984f;if(cp[m][1]<0)continue;F r=cr[m]*(1+.018f*s),am=cq[m]*expf(-s*(m<34?.028f:.020f));for(int g=0;g<3;g++){F ox=cp[m][0]-cv[m][0]*g/3,oy=cp[m][1]-cv[m][1]*g/3,oz=cp[m][2]-cv[m][2]*g/3;int R=ceilf(r);for(int k=-R;k<=R;k++)for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int xx=ox+i,yy=oy+j,zz=oz+k;if(xx<2||yy<1||zz<2||xx>=X-2||yy>=Y-2||zz>=Z-2)continue;F q=1-sqrtf(i*i+j*j+k*k)/r;if(q<=0)continue;F n=fb(xx*.16f,yy*.16f,zz*.16f,seed+40+m%7);int c=I(xx,yy,zz);d[c]+=q*am*fmaxf(n*2.6f-.85f,0)*.6f;if(d[c]>1.6f)d[c]=1.6f;if(m<34){v[c]+=(cv[m][1]*.55f-v[c])*q*.25f;u[c]+=(cv[m][0]*.55f-u[c])*q*.25f;w[c]+=(cv[m][2]*.55f-w[c])*q*.25f;}}}}
   /* 바닥으로 번지는 먼지 */if(s<16)for(int k=2;k<Z-2;k++)for(int j=0;j<Y*.05f;j++)for(int i=2;i<X-2;i++){F x=i-cx,z=k-cz,r=sqrtf(x*x+z*z)+.1f;if(r<X*.16f){int c=I(i,j,k);F n=fb(i*.09f,j*.09f,k*.09f,seed+3);d[c]+=.09f*n*(1-s/16.f);u[c]+=x/r*.5f*n;w[c]+=z/r*.5f*n;}}}
  F by=kind==0?.055f:kind==1?.085f:.062f,co=kind==0?.985f:kind==1?.968f:.972f,wt=kind==0?.004f:.0f;
#pragma omp parallel for
  for(int c=0;c<N;c++){v[c]+=T[c]*by-d[c]*wt;T[c]*=co;T[c]-=kind==2?.0135f:.004f;if(T[c]<0)T[c]=0;d[c]*=kind==0?.9945f:kind==1?.994f:kind==3?(s<34?.9885f:.970f):.955f;if(kind==3)v[c]-=d[c]*.012f;if(kind==1&&T[c]>.25f)d[c]+=.022f*T[c];if(kind==2&&T[c]>.05f&&T[c]<.5f)d[c]+=.012f;}
  vort(kind==0?.20f:kind==1?.24f:.22f);if(kind==1){F g=s<7?1:0;for(int c=0;c<N;c++)src[c]*=g?0.8f:0;}
  proj(kind==1?36:26,kind==1&&s<8?src:0);
  adv(&d,&a,h);adv(&T,&a,h);{F*uu=u,*vv=v,*ww=w;F*A=t1,*B=t2,*C=t3;
#pragma omp parallel for
   for(int k=0;k<Z;k++)for(int j=0;j<Y;j++)for(int i=0;i<X;i++){int c=I(i,j,k);F x=i-uu[c],y=j-vv[c],z=k-ww[c];A[c]=tri(uu,x,y,z)*.996f;B[c]=tri(vv,x,y,z)*.996f;C[c]=tri(ww,x,y,z)*.996f;}
   t1=u;t2=v;t3=w;u=A;v=B;w=C;}
  /* 가장자리에 닿으면 스러진다 */
#pragma omp parallel for
  for(int k=0;k<Z;k++)for(int j=0;j<Y;j++)for(int i=0;i<X;i++){F e=fminf(fminf(i,X-1-i),fminf(k,Z-1-k));e=fminf(e,Y-1-j);if(e<7){F g=e/7;g=.80f+.20f*g;int c=I(i,j,k);d[c]*=g;T[c]*=g;}}
  if(s>=warm&&(s-warm)%sub==0){F kd=kind==0?.115f:kind==1?.22f:kind==3?.34f:.06f,kl=kind==0?.055f:kind==1?.075f:kind==3?.085f:.03f;draw(out+(size_t)f*W*H*5,W,H,kd,kl,0,X-1,0,Y-1);f++;if(f>=frames)break;}}
 for(int i=0;i<13;i++)free(*al[i]);free(src);}
