/* 몸의 틈마다 하늘이 얼마나 가려지는지 잰다: 점마다 반구로 빛을 쏜다 */
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <omp.h>
typedef float F;
void ao(int nv,const F*P,const F*N,int nt,const F*T/*삼각형 9개씩*/,int nr,F maxd,F*out){F lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9};for(int i=0;i<nt*3;i++)for(int k=0;k<3;k++){F v=T[i*3+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v;}F c=.035f;int G[3];for(int k=0;k<3;k++){lo[k]-=.01f;G[k]=(int)((hi[k]+.01f-lo[k])/c)+1;}int nc=G[0]*G[1]*G[2];int*cnt=calloc(nc+1,4);
 #define CELLS(BODY) for(int t=0;t<nt;t++){int a[3],b[3];for(int k=0;k<3;k++){F m=fminf(T[t*9+k],fminf(T[t*9+3+k],T[t*9+6+k])),M=fmaxf(T[t*9+k],fmaxf(T[t*9+3+k],T[t*9+6+k]));a[k]=(m-lo[k])/c;b[k]=(M-lo[k])/c;if(b[k]>=G[k])b[k]=G[k]-1;}for(int z=a[2];z<=b[2];z++)for(int y=a[1];y<=b[1];y++)for(int x=a[0];x<=b[0];x++){int q=(z*G[1]+y)*G[0]+x;BODY}}
 CELLS(cnt[q+1]++;) for(int i=0;i<nc;i++)cnt[i+1]+=cnt[i];int*L=malloc(4*(cnt[nc]+1)),*w=malloc(4*nc);memcpy(w,cnt,4*nc);CELLS(L[w[q]++]=t;)
 F*D=malloc(nr*12);for(int i=0;i<nr;i++){F u=(i+.5f)/nr,r=sqrtf(u),a=i*2.399963f;D[i*3]=r*cosf(a);D[i*3+1]=r*sinf(a);D[i*3+2]=sqrtf(1-u);}
 #pragma omp parallel for schedule(dynamic,64)
 for(int i=0;i<nv;i++){const F*p=P+i*3,*n=N+i*3;F ax=fabsf(n[0])>.7f?0:1,ay=1-ax,t1[3]={ay*n[2]-0*n[1],0*n[0]-ax*n[2],ax*n[1]-ay*n[0]};F l=1/sqrtf(t1[0]*t1[0]+t1[1]*t1[1]+t1[2]*t1[2]+1e-12f);for(int k=0;k<3;k++)t1[k]*=l;F t2[3]={n[1]*t1[2]-n[2]*t1[1],n[2]*t1[0]-n[0]*t1[2],n[0]*t1[1]-n[1]*t1[0]};F S=0,V=0;
  for(int r=0;r<nr;r++){F d[3];for(int k=0;k<3;k++)d[k]=t1[k]*D[r*3]+t2[k]*D[r*3+1]+n[k]*D[r*3+2];F o[3];for(int k=0;k<3;k++)o[k]=p[k]+n[k]*.0035f+d[k]*.002f;F wt=.30f+.70f*fmaxf(0,d[1]);S+=wt;F best=maxd;int x[3],st[3];F tm[3],td[3];int in=1;for(int k=0;k<3;k++){F g=(o[k]-lo[k])/c;x[k]=(int)floorf(g);if(d[k]>0){st[k]=1;tm[k]=(x[k]+1-g)*c/d[k];}else{st[k]=-1;tm[k]=d[k]<0?(x[k]-g)*c/d[k]:1e9f;}td[k]=d[k]!=0?c/fabsf(d[k]):1e9f;}
   F tt=0;while(tt<best){if(x[0]>=0&&x[1]>=0&&x[2]>=0&&x[0]<G[0]&&x[1]<G[1]&&x[2]<G[2]){int q=(x[2]*G[1]+x[1])*G[0]+x[0];for(int e=cnt[q];e<cnt[q+1];e++){const F*A=T+L[e]*9;F e1[3],e2[3],pv[3],tv[3],qv[3];for(int k=0;k<3;k++){e1[k]=A[3+k]-A[k];e2[k]=A[6+k]-A[k];}pv[0]=d[1]*e2[2]-d[2]*e2[1];pv[1]=d[2]*e2[0]-d[0]*e2[2];pv[2]=d[0]*e2[1]-d[1]*e2[0];F de=e1[0]*pv[0]+e1[1]*pv[1]+e1[2]*pv[2];if(fabsf(de)<1e-10f)continue;F iv=1/de;for(int k=0;k<3;k++)tv[k]=o[k]-A[k];F u=(tv[0]*pv[0]+tv[1]*pv[1]+tv[2]*pv[2])*iv;if(u<0||u>1)continue;qv[0]=tv[1]*e1[2]-tv[2]*e1[1];qv[1]=tv[2]*e1[0]-tv[0]*e1[2];qv[2]=tv[0]*e1[1]-tv[1]*e1[0];F v=(d[0]*qv[0]+d[1]*qv[1]+d[2]*qv[2])*iv;if(v<0||u+v>1)continue;F t=(e2[0]*qv[0]+e2[1]*qv[1]+e2[2]*qv[2])*iv;if(t>.0004f&&t<best)best=t;}}
    int k=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2);tt=tm[k];x[k]+=st[k];tm[k]+=td[k];}
   V+=wt*(best>=maxd?1:powf(best/maxd,.8f)*.75f);}
  out[i]=V/S;}
 free(cnt);free(L);free(w);free(D);}
