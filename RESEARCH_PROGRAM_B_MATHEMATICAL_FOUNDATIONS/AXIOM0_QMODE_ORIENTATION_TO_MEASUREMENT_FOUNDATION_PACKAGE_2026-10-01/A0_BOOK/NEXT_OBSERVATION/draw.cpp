#include <algorithm>
#include <vector>
#include <numeric>
#include <random>
#include <fstream>
#include <iostream>
using namespace std;
struct Edge {int a,b,c,e;};
int main(){
 vector<vector<Edge>> pool(174);
 for(auto &row:pool){int n;cin>>n;row.resize(n);for(auto &p:row)cin>>p.a>>p.b>>p.c>>p.e;}
 mt19937_64 rng(310127);
 vector<unsigned long long> rank(17186);
 vector<int> used(rank.size()),order(174);
 iota(order.begin(),order.end(),0);
 ofstream out("draws.csv"),ex("examples.csv");
 out<<"draw,original_FN,original_NF,equal_FN,equal_NF\n";
 int seen[4]={},ok=0;
 for(int trial=1;trial<=100000;trial++){
  for(auto &r:rank)r=rng();
  shuffle(order.begin(),order.end(),rng);
  int c[3]={},e[3]={},chosen[174];bool valid=true;
  for(int k:order){
   int best=-1;
   for(int i=0;i<pool[k].size();i++){
    auto p=pool[k][i];if(used[p.a]==trial||used[p.b]==trial)continue;
    if(best<0||rank[p.a]<rank[pool[k][best].a]||(p.a==pool[k][best].a&&rank[p.b]<rank[pool[k][best].b]))best=i;
   }
   if(best<0){valid=false;break;}
   chosen[k]=best;auto p=pool[k][best];used[p.a]=used[p.b]=trial;c[p.c]++;e[p.e]++;
  }
  if(!valid)continue;
  ok++;out<<trial<<','<<c[1]<<','<<c[2]<<','<<e[1]<<','<<e[2]<<'\n';
  int flag=(c[1]==18&&c[2]==0)+2*(e[1]==6&&e[2]==6);
  if(seen[flag]++<5||flag==3){ex<<trial;for(int z:chosen)ex<<','<<z;ex<<'\n';}
 }
 cout<<ok;for(auto n:seen)cout<<" "<<n;cout<<endl;
}
