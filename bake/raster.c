// Orthographic triangle raster. Writes color, region and depth per pixel.
#include <math.h>
#include <string.h>
typedef unsigned char u8;
void raster(int nf,const int*F,const float*P,const float*N,const float*UV,const int*flat,int tw,int th,const u8*tex,const u8*reg,int W,int H,float*Z,u8*out,u8*rid){
 for(int i=0;i<W*H;i++)Z[i]=-1e9f;
 memset(out,0,W*H*4);memset(rid,0,W*H);
 for(int t=0;t<nf;t++){
  const int a=F[3*t],b=F[3*t+1],c=F[3*t+2];
  const float ax=P[3*a],ay=P[3*a+1],bx=P[3*b]-ax,by=P[3*b+1]-ay,cx=P[3*c]-ax,cy=P[3*c+1]-ay,det=bx*cy-by*cx;
  if(fabsf(det)<1e-7f)continue;
  float x0=fminf(0,fminf(bx,cx))+ax,x1=fmaxf(0,fmaxf(bx,cx))+ax,y0=fminf(0,fminf(by,cy))+ay,y1=fmaxf(0,fmaxf(by,cy))+ay;
  int X0=x0<0?0:(int)ceilf(x0),X1=x1>W-1?W-1:(int)floorf(x1),Y0=y0<0?0:(int)ceilf(y0),Y1=y1>H-1?H-1:(int)floorf(y1);
  for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){
   const float v=((x-ax)*cy-(y-ay)*cx)/det,w=((y-ay)*bx-(x-ax)*by)/det,u=1-v-w;
   if(u<-1e-5f||v<-1e-5f||w<-1e-5f)continue;
   const int i=y*W+x;const float z=u*P[3*a+2]+v*P[3*b+2]+w*P[3*c+2];
   if(z<=Z[i])continue;Z[i]=z;
   float n[3];for(int k=0;k<3;k++)n[k]=u*N[3*a+k]+v*N[3*b+k]+w*N[3*c+k];
   const float l=1/sqrtf(1e-6f+n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);
   const float key=(-.45f*n[0]+.72f*n[1]+.53f*n[2])*l;
   int col[3],r;
   if(flat[a]>=0){col[0]=flat[a]>>16&255;col[1]=flat[a]>>8&255;col[2]=flat[a]&255;r=flat[a]>>24;}
   else{
    int tx=(int)((u*UV[2*a]+v*UV[2*b]+w*UV[2*c])*tw),ty=(int)((u*UV[2*a+1]+v*UV[2*b+1]+w*UV[2*c+1])*th);
    tx=tx<0?0:tx>=tw?tw-1:tx;ty=ty<0?0:ty>=th?th-1:ty;
    const int q=ty*tw+tx;for(int k=0;k<3;k++)col[k]=tex[3*q+k];r=reg[q];
   }
   for(int k=0;k<3;k++)out[4*i+k]=col[k];
   out[4*i+3]=(u8)(127.5f+127.f*fmaxf(-1,fminf(1,key)));rid[i]=r;
  }
 }
}
