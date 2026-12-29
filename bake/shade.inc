    // Ink pixels across object silhouettes, tone-map the texture in sRGB, and
    // add a thin internal crease when surfaces are far apart in camera depth.
    vector<uint8_t> out(imgSize*imgSize*4);
    #ifdef EQUIP
    int ink=std::max(2,int(W*.0045f+.5f));
    #elif defined(BUILDING)
    int ink=std::max(3,int(W*.0037f+.5f));
    #else
    int ink=std::max(2,int(W*.0085f+.5f));
    #endif
    for(int y=0;y<imgSize;y++)for(int x=0;x<imgSize;x++){
      int rgba[4]={};
      for(int j=0;j<sub;j++)for(int k=0;k<sub;k++){
        int X=x*sub+k,Y=y*sub+j,i=Y*W+X;
        if(X<ink||X>=W-ink||Y<ink||Y>=W-ink)continue;
        auto b=bytes.data()+8*i;
        if(!b[3]){
          bool outline=false;
          for(auto o:{-1,1,-W,W})if(bytes[(i+o*ink)*8+3])outline=true;
          int h=int(ink*.78f);
          if(!outline)for(auto o:{-1-W,1-W,-W+1,W-1,W+1})if(bytes[(i+o*h)*8+3])outline=true;
          if(!outline)continue;
          rgba[0]+=47;rgba[1]+=29;rgba[2]+=32;rgba[3]+=255;
          continue;
        }
        float key=b[6]/255.f;
        float lum=.255*b[0]+.63*b[1]+.115*b[2];
        // Soft light bands protect painted features as the normals rotate.
        float band=clamp((key-.49f)*10.f,0.f,1.f),gloss=clamp((key-.81f)*8.f,0.f,1.f);
        float intensity=.886f+.209f*key+.139f*band+.064f*gloss;
        float rim=(1.f-b[7]/255.f);
        float crease=0;
        for(auto o:{-1,1,-W,W}){
          auto side=i+o*int(sub);
          float gap=z[side]-z[i];
          crease=max(crease,clamp((gap-.053f)*12.f,0.f,1.f));
        }
        // Four nearby samples darken folds where multiple layers meet.
        float shade=0.f;
        if(X>=3*sub && X<W-3*sub && Y>=3*sub && Y<W-3*sub){
          for(auto o:{-1-W,1-W,-1+W,1+W}){
            float gap=z[i+o*sub*3]-z[i];
            shade+=clamp((gap-.025f)*12.f,0.f,1.f);
          }
        }
        intensity*=1.f-.32f*crease-.13f*rim*rim-.033f*shade;
        float warmth=max(0.f,(key-.61f)*2.f)*rim;
        for(int c=0;c<3;c++){
          float tone=lum+1.22f*(b[c]-lum)+.044f*(lum-104.f);
          float b0=tone*intensity*(c==2?1.006f:1.044f);
          float color=b0+(c==0?38.f:c==1?27.f:14.f)*warmth+(c==2?6:2);
          // Compress highlights so eyes, enamel and pale fabric keep detail.
          if(color>224.f)color=224.f+30.f*(1.f-expf((224.f-color)/30.f));
          rgba[c]+=clamp8(color);
        }
        rgba[3]+=255;
      }
      int a=rgba[3]/255,idx=(x+y*imgSize)*4;
      if(a)for(int c=0;c<3;c++)out[idx+c]=rgba[c]/a;
      out[idx+3]=rgba[3]/(sub*sub);
    }
    fwrite(out.data(),1,out.size(),stdout);fflush(stdout);
