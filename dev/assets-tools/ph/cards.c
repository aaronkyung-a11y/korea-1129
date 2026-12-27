#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
/* 정사영으로 찍는다. P 9n, UV 6n, S 3n(꼭짓점 밝기), R: 오른쪽·위·보는쪽 축. out: rgb+z, cov 0/1 */
void raster(int n,const float*P,const float*UV,const float*S,const float*N,const uint8_t*T,int tw,int th,int alphaT,const float*R,float ox,float oy,float sc,int W,int H,float*z,uint8_t*o,uint8_t*on){
 for(int t=0;t<n;t++){const float*p=P+9*t,*u=UV+6*t,*s=S+3*t,*m=N+9*t;float x[3],y[3],d[3];for(int k=0;k<3;k++){const float*q=p+3*k;x[k]=((q[0]*R[0]+q[1]*R[1]+q[2]*R[2])-ox)*sc+W*.5f;y[k]=H*.5f-((q[0]*R[3]+q[1]*R[4]+q[2]*R[5])-oy)*sc;d[k]=q[0]*R[6]+q[1]*R[7]+q[2]*R[8];}
  float a=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]);if(fabsf(a)<1e-9f)continue;float ia=1/a;int x0=(int)floorf(fminf(x[0],fminf(x[1],x[2]))-.5f),x1=(int)ceilf(fmaxf(x[0],fmaxf(x[1],x[2]))),y0=(int)floorf(fminf(y[0],fminf(y[1],y[2]))-.5f),y1=(int)ceilf(fmaxf(y[0],fmaxf(y[1],y[2])));if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;
  for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){float px=i+.5f,py=j+.5f,w1=((px-x[0])*(y[2]-y[0])-(x[2]-x[0])*(py-y[0]))*ia,w2=((x[1]-x[0])*(py-y[0])-(px-x[0])*(y[1]-y[0]))*ia,w0=1-w1-w2;if(w0<-.001f||w1<-.001f||w2<-.001f)continue;float dd=d[0]*w0+d[1]*w1+d[2]*w2;int k=j*W+i;if(dd<=z[k])continue;
   float uu=u[0]*w0+u[2]*w1+u[4]*w2,vv=u[1]*w0+u[3]*w1+u[5]*w2;uu-=floorf(uu);vv-=floorf(vv);const uint8_t*c=T+4*((int)(vv*th)%th*tw+(int)(uu*tw)%tw);if(alphaT&&c[3]<110)continue;z[k]=dd;float sh=s[0]*w0+s[1]*w1+s[2]*w2;for(int q=0;q<3;q++){float v=c[q]*sh;o[4*k+q]=v>255?255:v;}o[4*k+3]=255;
   float nx=m[0]*w0+m[3]*w1+m[6]*w2,ny=m[1]*w0+m[4]*w1+m[7]*w2,nz=m[2]*w0+m[5]*w1+m[8]*w2;float a1=nx*R[0]+ny*R[1]+nz*R[2],a2=nx*R[3]+ny*R[4]+nz*R[5],a3=nx*R[6]+ny*R[7]+nz*R[8];if(a3<0){a1=-a1;a2=-a2;a3=-a3;}float l=1/sqrtf(a1*a1+a2*a2+a3*a3+1e-9f);on[3*k]=127.5f+127.5f*a1*l;on[3*k+1]=127.5f+127.5f*a2*l;on[3*k+2]=127.5f+127.5f*a3*l;}}}
/* 빽빽함 격자에서 바깥까지 얼마나 가려지는가 */
void occl(const float*D,int nx,int ny,int nz,const float*dir,int nd,float k,float*O){for(int z=0;z<nz;z++)for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){float s=0,ws=0;for(int d=0;d<nd;d++){const float*v=dir+4*d;float a=0,px=x+.5f,py=y+.5f,pz=z+.5f;for(int i=0;i<64;i++){px+=v[0];py+=v[1];pz+=v[2];int X=(int)floorf(px),Y=(int)floorf(py),Z=(int)floorf(pz);if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz)break;a+=D[(Z*ny+Y)*nx+X];}s+=v[3]*expf(-a*k);ws+=v[3];}O[(z*ny+y)*nx+x]=s/ws;}}
