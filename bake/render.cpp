#include <cstdio>
#include <cstdint>
#include <cmath>
#include <vector>
#include <algorithm>
#include <string>
#include <fstream>
#include <iostream>
using namespace std;
const int S=2048;
unsigned char tex[S*S*3];
struct Vertex {float x,y,z,nx,ny,nz,u,v,restY;};
struct Triangle {int a,b,c;};
int imgSize,sub;
inline int clamp8(float x){return int(max(0.0f,min(255.0f,x+0.5f)));}
int main(int argc,char**argv) {
  FILE* t=fopen(argv[1],"rb");if(!t||fread(tex,1,sizeof(tex),t)!=sizeof(tex))return 1;fclose(t);
  int top[4];
  while(fread(top,4,4,stdin)==4){
    int nv=top[0],nf=top[1];imgSize=top[2];sub=top[3];int W=imgSize*sub;
    vector<Vertex> V(nv);vector<Triangle> F(nf);
    if(fread(V.data(),sizeof(Vertex),nv,stdin)!=nv||fread(F.data(),sizeof(Triangle),nf,stdin)!=nf)return 2;
    for(auto& v:V){v.x=v.x*W-.5f;v.y=v.y*W-.5f;if(v.u>=0){v.u=clamp(v.u*(float)S-.5f,0.f,(float)S-1.001f);v.v=clamp(v.v*(float)S-.5f,0.f,(float)S-1.001f);}}
    vector<float> z(W*W,-1e9);vector<uint8_t> bytes(W*W*8);
    for(auto& f:F){
       Vertex a=V[f.a],b=V[f.b],c=V[f.c];
       float bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,det=bx*cy-by*cx;
       if(abs(det)<.000001)continue;
       int x0=max(0,int(ceil(min({a.x,b.x,c.x})))),x1=min(W-1,int(floor(max({a.x,b.x,c.x}))));
       int y0=max(0,int(ceil(min({a.y,b.y,c.y})))),y1=min(W-1,int(floor(max({a.y,b.y,c.y}))));
       for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
         float v=((x-a.x)*cy-(y-a.y)*cx)/det,w=((y-a.y)*bx-(x-a.x)*by)/det,u=1-v-w;
         if(min(u,min(v,w))<-.00001f)continue;
         int i=y*W+x;float d=u*a.z+v*b.z+w*c.z;
         if(d<=z[i])continue;z[i]=d;
         float U=u*a.u+v*b.u+w*c.u,T=u*a.v+v*b.v+w*c.v;
         float nx=u*a.nx+v*b.nx+w*c.nx,ny=u*a.ny+v*b.ny+w*c.ny,nz=u*a.nz+v*b.nz+w*c.nz;
         float il=1/sqrt(.00001f+nx*nx+ny*ny+nz*nz);nx*=il;ny*=il;nz*=il;
         float key=max(0.f,-.48f*nx+.69f*ny+.541f*nz);
         float rim=max(0.f,.8f*nx+.42f*ny-.42f*nz);
         float edge=1-clamp(nz,0.f,1.f);
         float brightness=.955f+.22f*key+.061f*ny+.054f*rim-.135f*edge*edge;
         int tx=clamp((int)U,0,S-2),ty=clamp((int)T,0,S-2);float fx=U-tx,fy=T-ty;
         for(int j=0;j<3;j++){
            auto p=tex+(ty*S+tx)*3+j;
            float color=(1-fy)*((1-fx)*p[0]+fx*p[3])+fy*((1-fx)*p[3*S]+fx*p[3*S+3]);
            // A negative U denotes flat RGB trim on new solid geometry.
            if(a.u<0) color=(int(-a.u)>>(16-8*j))&255;
            bytes[8*i+j]=clamp8(color);
         }
         bytes[8*i+3]=255;
         bytes[8*i+4]=clamp8(127.5f+d*225.f);
         bytes[8*i+5]=clamp8(255.f*(u*a.restY+v*b.restY+w*c.restY));
         #ifdef EQUIP
         bytes[8*i+5]=(u*a.restY+v*b.restY+w*c.restY)>0;
         #endif
         bytes[8*i+6]=clamp8(127.5f+127.5f*(-.51f*nx+.78f*ny+.355f*nz));
         bytes[8*i+7]=clamp8(255.f*max(0.f,nz));
       }
    }
    #ifdef EQUIP
    for(int i=0;i<W*W;i++)if(!bytes[8*i+5])bytes[8*i+3]=0;
    #endif
    #include "shade.inc"
  }
}
