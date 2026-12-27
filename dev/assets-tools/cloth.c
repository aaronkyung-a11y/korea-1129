#include <math.h>
#include <stdlib.h>
/* 위치 기반 천 셈. E: 변(i,j), L: 쉬는 길이, B: 굽힘(마주 보는 꼭짓점), p0 n0: 몸 위의 처음 자리와 법선, lo hi: 드나들 수 있는 깊이, pin: 붙잡힌 정도 */
void sim(int n,float*p,const float*p0,const float*n0,const float*lo,const float*hi,const float*pin,int ne,const int*E,const float*L,int nb,const int*B,const float*Lb,float kb,int steps,int it,float g,float tang){
 float*q=malloc(sizeof(float)*3*n),*v=calloc(3*n,sizeof(float));
 for(int s=0;s<steps;s++){for(int i=0;i<3*n;i++){q[i]=p[i];v[i]*=.965f;}for(int i=0;i<n;i++){v[3*i+1]-=g;for(int k=0;k<3;k++)p[3*i+k]+=v[3*i+k];}
  for(int t=0;t<it;t++){
   for(int e=0;e<ne;e++){int a=E[2*e]*3,b=E[2*e+1]*3;float x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],l=sqrtf(x*x+y*y+z*z)+1e-9f,d=(l-L[e])/l*.5f;d*=l>L[e]?.95f:.75f;p[a]+=x*d;p[a+1]+=y*d;p[a+2]+=z*d;p[b]-=x*d;p[b+1]-=y*d;p[b+2]-=z*d;}
   for(int e=0;e<nb;e++){int a=B[2*e]*3,b=B[2*e+1]*3;float x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],l=sqrtf(x*x+y*y+z*z)+1e-9f,d=(l-Lb[e])/l*.5f*kb;p[a]+=x*d;p[a+1]+=y*d;p[a+2]+=z*d;p[b]-=x*d;p[b+1]-=y*d;p[b+2]-=z*d;}
   for(int i=0;i<n;i++){float*a=p+3*i;const float*o=p0+3*i,*m=n0+3*i;float x=a[0]-o[0],y=a[1]-o[1],z=a[2]-o[2],d=x*m[0]+y*m[1]+z*m[2],c=d<lo[i]?lo[i]-d:d>hi[i]?hi[i]-d:0;float tx=x-d*m[0],ty=y-d*m[1],tz=z-d*m[2],tl=sqrtf(tx*tx+ty*ty+tz*tz),h=tl>tang?(tang/tl-1):0;a[0]+=c*m[0]+tx*h;a[1]+=c*m[1]+ty*h;a[2]+=c*m[2]+tz*h;float w=pin[i];a[0]+=(o[0]-a[0])*w;a[1]+=(o[1]-a[1])*w;a[2]+=(o[2]-a[2])*w;}}
  for(int i=0;i<3*n;i++){v[i]=(p[i]-q[i]);if(v[i]>.004f)v[i]=.004f;if(v[i]<-.004f)v[i]=-.004f;}}
 free(q);free(v);}
