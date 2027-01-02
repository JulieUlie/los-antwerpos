// What every statue in and around Antwerp looks like: a free impression after its title, maker, description and photographs (Wikimedia Commons, museum and city pages), not a copy.
// name | foot: kind height,width/colour | colour | size | parts. A part without its own colour takes the one of the line; figures, animals and heads without a place stand on the foot, at the size of the line. See site/js/beelden.js.
const TEXT = `
Brabofontein|-|patina|2.1|r:3.4,2.6,5@0,0,0,0,1#grey q:2.4,.5@1.9,-1.3,.9,2.4,1 q:2.4,.5@-1.9,1.3,.9,5.5,1 f:recline;woman;long;L=up@1.5,1.2,1.2,.6,1.6 f:recline;woman;long;R=up@-1.4,-1.3,1.2,3.6,1.6 f:kneel;L=up;R=up;wings@.5,-.9,2.4,-1,1.5 f:kneel;L=up;R=up@-.5,.9,2.4,2.1,1.5 u:2.6,1.1,.5@0,0,3.7,0,1 f:run;R=throw;L=fwd;r=hand;curls@0,0,4.3,0,2.3
Pieter Paul Rubens|q3.2,2/white|patina|2.3|f:stand;L=hip;R=low;cape;hat=feather;beard;r=hat s:3,.5,.4,.2,.5@-.7,.5,3.2
Lange Wapper|q1/stone|patina|3|f:wide;L=hip;R=hip;hat=cap;coat f:stoop;L=up@1.1,-.5,1,3.4,1.3 f:sit;R=up;block@1,.6,1,3,1.2
Nello & Patrasche|-|white|3|o:1.2,.5,.62,.62,.55,.72 l:1.5,.5,.5,2.25,.5,.28,.42,.24 o:2.35,.5,.34,.13,.1#ink o:.95,1.1,.62,.16,.36,.1 o:.95,-.12,.62,.16,.36,.1 o:.55,-.45,1.05,.62,.6,.6 o:.35,-.45,1.35,.5,.34,.52#stone l:.5,-.9,.6,1.6,-.5,.35,.22,.14 l:.4,.9,.35,1.9,1.35,.16,.26,.18 o:-.4,.2,.45,1,.6,1.05 b:-2.4,0,0,3.6,3.4,.16,3.4,3.2#grey s:5,3,2.6,.16,.05,.9@-1.5,.1,.14#zinc
Hendrik Conscience|q2/stone|patina|2.1|f:chair;L=knee;R=chin;coat;beard;block;l=book
Leopold I|q4,2.6/stone|patina|2.4|a:horse;rear f:chair;hat=crown;R=point;L=hold;coat;cape@-.1,0,6.9,0,2
David Teniers|q2.6,1.5/brick|patina|2.2|f:stand;long;cape;L=hip;R=hold;beard;l=rest;r=palette
Jacob Jordaens|q2.4,1.5/stone|patina|2.1|f:stand;L=hold;R=high;cape;beard;curls;l=palette;r=pen
Quinten Massijs|q2.1,1.3/stone|stone|2.1|f:stand;R=chest;L=down;coat;hat=beret;long k:.5,.9,.12@-.7,.7,2.1#iron b:-.5,.8,2.1,.5,.5,.5#iron
Antoon Van Dyck|q2.5,1.4/stone|white|2.1|f:stand;L=hip;R=hold;cape;long;r=palette;beard
Baron H. Leys|q2.3,1.5/stone|white|2.1|f:stand;R=hold;L=chest;coat;beard;r=scroll
Lambermont|q3.4,2.2/stone|patina|2|f:stand;coat;beard;R=chest;L=hold;l=scroll f:sit;woman;block;L=up@1.5,1,.6,.5,1.4 q:1.6,.35@1.4,-1,.5,-.6,1 u:2,1.1,.5,1.6@-1.4,0,.5,1.5,1
Schelde Vrij|-|stone|2|p:s,2,5@0,0,0#stone p:q,3.4,2.6@0,0,2#cream f:recline;woman;L=up@1.9,1,2,.4,1.8 f:recline;beard;R=up@-1.9,-1,2,3.5,1.8 f:sit;woman;block;R=up@1,-1.8,2,-1.2,1.7 f:sit;block;L=up@-1,1.8,2,1.9,1.7 u:2.2,1.2,.6@0,0,5.3,.4,1 r:1.2,2.6,8@0,0,5.3 f:stand;beard;R=up;r=trident;L=hip;cape;hat=crown@0,0,7.9,.3,2.1#gold
Beeld Heilige Catharina|c2.8,1.3/stone|stone|1.9|f:stand;woman;robe;hat=crown;long;R=rest;r=rest;L=hold;l=wheel;cape b:1,0,.5,.5,.5,.35#iron b:-1,0,.5,.5,.5,.35#iron
Atlas|c1.6,1.3/stone|patina|2.1|f:kneel;beard;L=up;R=up;nod=.06 o:.25,0,4,.75 t:.25,0,4,.8,.04,.4#gold t:.25,0,4,.8,.04,1.57#gold
Jan Olieslagers|q1.6,1.4/stone|stone|2.1|f:firm;coat;hat=scarf;L=hip;R=down;glasses;r=hat l:-.6,-2.2,3.6,-.6,2.2,3.6,.12#stone l:-.6,-2.2,4.3,-.6,2.2,4.3,.12#stone l:-.6,-1.8,3.6,-.6,-1.8,4.3,.05 l:-.6,1.8,3.6,-.6,1.8,4.3,.05
Jan van Beers|q1.8,1.4/stone|white|2|f:chair;L=knee;R=hold;coat;beard;block;r=pen;l=book
Monument Jan van Beers|q2,1.5/stone|cream|2|f:stand;R=chest;L=hold;coat;beard;l=book f:sit;woman;block;R=up;r=pen@1.3,0,.3,0,1.5
Theodoor Verstraete|q1.7,1.1/stone|patina|2|f:stand;R=hold;L=hip;coat;beard;hat=brim;r=palette
Theodoor Van Rijswijck|q2.2,1.3/stone|white|2|f:stand;R=fwd;L=chest;coat;curls;l=book
Standbeeld Jan Van Rijswijck|q2.6,1.7/stone|patina|2.1|f:stand;R=fwd;L=down;coat;beard k:.1,.1 f:sit;woman;block;L=up;r=flag;R=hold@1.5,0,.4,0,1.5
Louis Major|q.8,1.3/stone|bronze|2|f:walk;R=fist;L=point;coat;glasses
Camille Huysmans|b.5,1/stone|bronze|2|f:stoop;tip=.12;thin;coat;R=hold;L=back;hat=brim;r=staff;fat=.82
Peter Benoit|b.6,7/stone|stone|2|c:0,0,.6,2.6,.5#sky g:3.4,5,.4,.5@-1.2,0,.6#cream t:-.6,0,2.4,1.1,.06,1.57,0,.5#gold z:;beard@.2,0,2.2,0,2.2 b:.2,0,.6,1,1,1.6#cream
Peter Benoitmonument|b.5,6/stone|cream|2|c:0,0,.5,2.3,.4#sky l:0,-1.6,.5,0,-1.2,5,.18 l:0,1.6,.5,0,1.2,5,.18 t:0,0,4.7,1.25,.14,1.57,0,.5 f:sit;L=up;R=up;block;l=lute@.4,0,.9,0,1.9#patina
Buildrager|q1.1,1/stone|bronze|2.1|f:walk;L=head;R=hip;l=sack;hat=scarf
De Zaaier|q1,1/stone|bronze|2.1|f:walk;R=side;L=hold;l=basket;hat=brim
Willem Elsschot|b.15,1/stone|bronze|1.95|f:firm;coat;glasses;hat=brim;L=back;R=hold;r=book
Julien Schoenaerts|b.3,1.1/stone|bronze|2|f:stand;coat;long;R=fwd;L=chest;beard
Bronzen standbeeld Paul Van Ostaijen|b.15,1/stone|bronze|1.95|f:walk;coat;hat=top;L=hip;R=hold;r=staff;fat=.85
Monument Koning Boudewijn|b.4,1.3/stone|bronze|2|f:stand;coat;glasses;L=down;R=wave
Albert I|q2.6,1.9/stone|patina|2.2|a:horse;walk f:chair;hat=helmet;coat;R=hold;L=hold;glasses@0,0,5.4,0,2
Albert 1|q1.6,.9/stone|bronze|2|z:helmet;moustache;glasses
Herdenkingsmonument Koningin Astrid|n2.8,2/white|white|2|f:stand;woman;robe;L=hold;R=down;bun;l=child;cape@.5,0,0,0,1.9
Willem van Oranje en Marnix van Sint-Aldegonde|q.9,2/stone|bronze|2|f:stand;cape;beard;hat=cap;R=point;L=hip;l=rest@0,-.55,.9,.2,1.95 f:stand;coat;beard;R=hold;r=scroll;L=chest;hat=beret@0,.6,.9,-.25,1.9
Tyl Uilenspiegel|c1,1/stone|patina|1.9|f:chair;L=hold;R=up;hat=horns;block;l=lute v:dove@-.5,.6,1,1,1#grey
Kari Lente|c.6,.9/stone|bronze|1.8|f:stand;woman;skirt;long;L=hip;R=wave
De Kiekeboes|b.25,3/stone|red|1.6|f:stand;coat;bald;L=down;R=wave;fat=1.1@0,-1.1,.25,0,1.7#blue f:stand;woman;skirt;curls;L=hip@0,-.35,.25,0,1.65#red f:stand;woman;long;skirt;R=hip@0,.4,.25,0,1.7#gold f:stand;L=down;R=up@0,1.1,.25,0,1.15#green
Wiske|b.3,.8/stone|bronze|1.35|f:stand;woman;skirt;bun;L=hold;R=hip;l=child
Het Havenboefje|b.3,.9/stone|bronze|1.35|f:sit;hat=cap;L=knee;R=chin;block
Het Antwerpse Havenmeisje|b.4,1/stone|bronze|1.6|f:walk;woman;skirt;long;L=hip;R=wave c:-.6,.5,.4,.14,.4,.18#iron
De Landverhuizer|b.4,1.2/stone|bronze|1.8|f:walk;coat;hat=cap;L=low;R=chest b:.1,.75,.4,.3,.6,.45#wood
Augustine Pautre|b.3,.9/stone|bronze|1.7|f:stand;woman;robe;bun;L=hip;R=hold;r=basket;hat=scarf
Onze Jan|b.4,.9/stone|bronze|1.7|f:stand;hat=cap;L=hip;R=hold;r=glass;fat=1.2
Den Deugniet|c.9,.7/stone|bronze|1.3|f:arch;tip=-.25;L=hip;R=hold;curls l:.45,0,1.6,1.1,0,1.1,.02,.03#sky
Louwke Poep|c1.6,1/stone|stone|2|f:firm;hat=helmet;coat;R=hold;r=spear;L=down
Beeldje Teun de Eierboer|b.3,.9/stone|bronze|1.5|f:walk;hat=cap;L=hold;l=basket;R=hold;r=staff;fat=1.15
De Boodschapper|c.8,1/stone|patina|2.2|f:lunge;L=up;R=throw;cape;tip=.3 h:.7,1.6,1.4,.09@0,0,1.2
De Universele Arbeider|b.6,1.4/stone|iron|2.4|f:wide;L=hip;R=up;r=hammer;fat=1.3
Cosmogolem|-|wood|4|b:0,-.5,0,.7,.5,2.1 b:0,.5,0,.7,.5,2.1 b:0,0,2.1,.9,1.7,2 b:0,-1.15,1.5,.45,.4,2.5 b:0,1.15,1.5,.45,.4,2.5 b:.1,0,4.2,.9,.9,1.1 b:.58,-.2,4.8,.06,.2,.2#ink b:.58,.2,4.8,.06,.2,.2#ink b:.47,0,2.9,.06,.7,.6#gold
Pepto Bismo|c.5,1.1/stone|steel|2|f:hang;L=side;R=side;hat=helmet;glasses@0,0,1.7,0,2#iron l:-.4,0,4.4,-.4,0,6,.05 t:-.4,0,6,1.5,.04,0#red l:-1.9,0,6,1.1,0,6,.08,.08#red l:-.4,-1.5,6,-.4,1.5,6,.08,.08#red c:-.45,0,3.7,.3,.9,.3#gold
Archaeopterix lithografica|b.3,1/stone|steel|2|v:eagle;open@0,0,.3,0,1.7 l:-.1,0,1.1,-.1,0,1.9,.03#red t:-.1,0,1.9,.3,.03,0#gold
Gerestaureerd "Magnetisch Veld"|b.2,3/stone|iron|2|c:0,0,.3,1.4,.15,1.4,16#rust t:0,0,.6,1.3,.08,0#steel t:0,0,1.3,.9,.08,.5#red l:0,0,.3,0,0,2.2,.07 o:0,0,2.3,.25#gold
Bing 2|b.2,2.4/stone|steel|2|o:0,0,1.6,1.7,.5#steel o:0,0,2,.7,.4#sky t:0,0,1.6,1.75,.06,0#red l:.9,0,.2,.6,0,1.3,.05 l:-.5,.8,.2,-.3,.5,1.3,.05 l:-.5,-.8,.2,-.3,-.5,1.3,.05
Misconceivable|b2.2,1.6/stone|white|2|u:5,1.5,.7,4.4,.45@.9,0,2.6,0,1#white
Archer|c1,1/stone|bronze|2|f:lunge;L=fwd;R=chest;l=bow
Heracles Boogschutter|r1.1,1.9/bronze|bronze|2.2|f:lunge;L=point;R=back;beard;tip=-.25 t:1.5,-.45,3.6,1.1,.045,1.57,1.57,.5#bronze l:1.5,-.45,2.5,1.5,-.45,4.7,.012
Balzac|c.5,1.2/stone|patina|2.4|f:firm;robe;cape;long;tip=-.16;armless;fat=1.15
Bronzen Tijdperk|c.6,.9/stone|bronze|2|f:stand;R=head;L=wave;curls
Koning en Koningin|b.9,2.2/white|patina|1.9|f:sit;L=knee;R=knee;hat=crown;robe;fat=.8@0,-.5,.5,.1,2 f:sit;woman;L=knee;R=knee;robe;fat=.72;bun@0,.5,.5,-.1,1.9 b:-.25,0,.9,.5,2.2,.5#bronze
De Middelandse Zee|b.4,1.5/stone|bronze|2.1|f:curl;woman;L=head;R=knee;bun;nod=.05
De Rivier|b.7,2.6/stone|iron|2.6|f:fall;woman;L=up;R=head;long
Niobe|b.5,2/stone|patina|2.4|f:recline;woman;L=head;R=up;long
Het grote paard|b.5,1.6/stone|iron|2|b:0,0,.5,1.8,1,1.3,1.5,.8,.2 c:.4,0,1.5,.55,1.1,.35,9 b:.7,0,2.3,.9,.5,1.2,.5,.3,.3,.5 t:-.3,0,1.6,.75,.16,1.57,.2 l:-.9,0,.6,-.2,.1,2.4,.16,.08
De ijsbeer|b.9,2.2/white|white|1.8|a:bear;walk
Steigerend paard|q1.1,1.3/stone|bronze|1.9|a:horse;rear
Pegasus|c5.5,.9/stone|patina|1.8|a:horse;rear;wings@0,0,5.5,0,1.7 f:fall;R=up@-1.2,.5,7.6,0,1.6
Ruiters|b.5,2.4/stone|bronze|1.6|a:horse;run@0,-.7,.5,0,1.5 f:chair;L=hold;R=up;tip=.25@-.1,-.7,2.2,0,1.5 a:horse;run@-.5,.8,.5,.15,1.5 f:chair;L=up;R=hold;tip=.25@-.6,.8,2.2,.15,1.5
Miracolo|b.6,1.6/stone|bronze|2|a:horse;rear f:fall;L=side;R=side@-1,0,3.1,0,1.6
Leeuw van Damascus|b.7,1.4/stone|patina|1.8|a:lion;walk
De Hond|b.4,1/stone|iron|2|a:dog
De hond|b.4,1/stone|iron|2|a:dog;sit
Stier|b.6,1.6/stone|bronze|1.4|a:bull
De stier|b.5,1.8/stone|iron|1.5|a:bull;graze
De koe|b.4,1.6/stone|rust|1.3|a:cow
Neushoorndier|b.4,1.9/stone|iron|1.2|a:rhino
Condor|r1.6,1.2/stone|patina|2.1|v:vulture;open
Kondor|q1.5,1/stone|bronze|2.2|v:vulture
Vogel|c1.2,.7/stone|steel|2|l:0,0,0,0,0,.95,.05 v:crow;fly@0,0,1.5,0,2
Grote vogel|b.6,1.2/stone|stone|3|v:goose
Vogel en aarde|c.5,1/stone|bronze|2|o:0,0,1.4,.9#rust v:dove;open@0,0,2.2,0,2.2
Phoenix|c.6,1/stone|gold|2.2|v:eagle;open@0,0,.9,0,2.2 x:12,1.1,.6,9,.07,.2#red
Twee kroeskroppelikanen|b.9,1.8/stone|bronze|2|v:pelican@0,-.5,.9,.3,1.7 v:pelican;open@-.1,.7,.9,-.3,1.7
Twee gieren op een olifantskop|q1.2,1.5/stone|bronze|2|o:0,0,2,.9,.8,.7 l:.7,0,1.8,1.3,0,1.2,.2,.1 v:vulture@-.1,-.45,2.7,.6,1.5 v:vulture;open@-.2,.5,2.7,-.5,1.5
Kameeldrijver|q1,2/stone|bronze|1.5|a:cow;walk@0,0,1,0,1.4 o:-.1,0,3.2,.4,.45 l:.9,0,2.7,1.4,0,3.9,.2,.12 f:walk;robe;hat=scarf;R=hold;r=staff@1.7,.7,1,0,1.5
De Mantis|b.4,1.4/stone|patina|2|i:2,6,1.2 l:.7,-.2,1.5,1.3,-.3,2.5,.06 l:1.3,-.3,2.5,1.1,-.3,1.6,.05 l:.7,.2,1.5,1.3,.3,2.5,.06 l:1.3,.3,2.5,1.1,.3,1.6,.05
Groot insekt|b.4,1.8/stone|iron|2|i:2.8,6,1.1,1
Musca|b.3,1.4/stone|ink|2|i:2,6,.8,1
Entomologische Schaking III|b.3,1.8/stone|rust|2|i:2.2,8,1.4 f:fall;woman;L=up;R=side;long@.2,0,2.1,1.4,1.1#steel
De Plastieken Walvis|b.3,2.4/blue|blue|2|q:5.5,1.1,.5@0,0,.3 b:.6,.5,1.6,.5,.3,.2#red b:-.4,-.6,1.5,.5,.3,.2#gold b:.1,.3,2.2,.4,.4,.15#white
Giraffen|-|gold|1.25|a:giraffe;spots@0,-1.1,0,.2,1.35 a:giraffe;spots@-.9,1,0,-.2,1.05
Gorilla|r.5,1.6/stone|ink|1.9|f:stoop;tip=.75;L=low;R=low;fat=1.55;bald;nod=.05
Chimpansees|r.9,2/wood|wood|1.3|f:squat;L=knee;R=chin;fat=1.3@.3,-.5,.8,.3,1.3 f:sit;L=up;R=knee;fat=1.3@-.2,.5,.7,-.2,1.2 y:3.4,1,4,1@-1,0,0#wood
Koala's en Goodfellowboomkangoeroe|-|grey|1.2|y:4.2,1.2,7,1@0,0,0#wood f:curl;L=fwd;R=fwd;fat=1.5@.3,0,1.9,3.1,1 f:curl;L=fwd;R=fwd;fat=1.5@-.3,.2,2.8,.2,.8 f:squat;L=fwd;R=low;fat=1.3@.7,-.6,1.2,2,1#rust
De Olifant|b.5,2.6/stone|grey|1.1|a:elephant;up
De kinderen noemen het een olifant|b.3,2/stone|stone|1|o:0,0,1.5,1.4,1 b:-.7,-.5,.3,.6,.5,1.2 b:-.7,.5,.3,.6,.5,1.2 b:.7,0,.3,.6,1.2,1.1 l:1.2,0,1.8,2.1,0,.5,.35,.16
Salamander|b.3,2/stone|gold|2|l:-.9,-.2,.5,.1,.2,.55,.18,.3 l:.1,.2,.55,.9,0,.6,.3,.22 o:1.1,0,.66,.3,.2 l:-.9,-.2,.5,-1.9,.5,.4,.18,.02 l:.6,.2,.6,.8,.8,.3,.09 l:.6,-.1,.6,.9,-.7,.3,.09 l:-.6,.1,.6,-.5,.7,.3,.09 l:-.6,-.3,.6,-.8,-.8,.3,.09
Paard verdedigt veulen tegen stier|b.4,3.4/stone|rust|1.5|a:horse;rear@0,-.3,.4,0,1.5 a:horse@-1.3,.6,.4,.2,.75 a:bull;run@2.1,0,.4,3.14,1.1#iron
Meisje met de geit|b.5,1.2/stone|bronze|1.6|f:stand;woman;skirt;L=low;R=hip;long@-.1,-.35,.5,0,1.7 a:goat@.2,.6,.5,0,1.2
Beeldengroep Man Vrouw Hond|b.4,2/stone|bronze|1.8|f:stand;L=down;R=hip@0,-.6,.4,0,1.9 f:stand;woman;L=hip;long@0,.2,.4,0,1.75 a:dog;sit@.4,.9,.4,0,1.2
t' Rood Wolfje|b.25,1.4/stone|red|1.7|a:wolf
Eagles in Motion|-|steel|2|l:0,0,0,0,0,3.4,.1 v:eagle;fly@.3,0,3,0,1.7 l:-1,1,0,-1,1,2.1,.08 v:eagle;fly@-.8,1,1.7,.6,1.3 l:-.8,-1,0,-.8,-1,2.6,.08 v:eagle;fly@-.6,-1,2.2,-.5,1.4
Eerste|b.5,1/stone|bronze|2|f:stand
Dansende vrouw en kind|c.6,1/stone|bronze|1.9|f:dance;woman;L=high;R=hold;r=child;long
De Danspas|c.5,.8/stone|bronze|2|f:dance;woman;L=side;R=up;skirt;bun
Ballerina|c.9,.7/stone|bronze|1.8|f:dance;woman;L=high;R=high;bun t:0,0,2.65,.42,.07,.1
Naakte Danseressen|c.5,1.6/stone|bronze|1.8|f:dance;woman;L=side;R=side;long@.5,0,.5,0,1.8 f:dance;woman;L=side;R=side;bun@-.3,.5,.5,2.1,1.8 f:dance;woman;L=side;R=side;curls@-.3,-.5,.5,4.2,1.8
Schaatsenrijdster|c.4,1/sky|bronze|2|f:skate;woman;L=side;R=back;skirt;bun
Meisje met springtouw|c.3,.9/stone|bronze|1.7|f:leap;tip=0;woman;L=side;R=side;skirt;l=rope
Lopend meisje|c.5,.9/stone|bronze|1.9|f:walk;woman;L=down;R=hold;long
De worstelaar|b.5,1/stone|bronze|2|f:squat;tip=.5;L=fwd;R=fwd;fat=1.35;bald
Worstelaars|q1,1.5/stone|bronze|2|f:lunge;tip=.55;L=fwd;R=low;fat=1.2@-.5,0,1,0,2 f:lunge;tip=.5;L=fwd;R=up;fat=1.2@.55,.1,1,3.1,2
Acrobaten|c.5,1/stone|bronze|1.6|f:wide;L=up;R=up;fat=1.1@0,0,.5,0,1.7 f:hang;L=side;R=side@0,0,3.2,0,1.5 f:fall;L=side;R=up@0,0,5,0,1
Four climbing people|-|red|1.5|b:0,0,0,.5,2.6,5.4#steel f:hang;L=up;R=head@.5,-.8,.5,3.14,1.5 f:hang;L=head;R=up@.5,.2,1.7,3.14,1.5#gold f:hang;L=up;R=up@.5,.9,2.9,3.14,1.5#blue f:sit;L=up;R=wave@0,-.3,4.9,0,1.5#green
Faun|c.9,.8/stone|bronze|1.9|f:stand;hat=horns;beard;R=chin;L=hip
Judith|c.7,.9/stone|bronze|2|f:stand;woman;L=hip;R=rest;r=rest;curls
Pandora|c.8,.8/stone|bronze|2|f:stand;woman;L=hold;R=chest;long b:.7,.4,1.8,.35,.35,.3#gold
Venus Victrix|c.7,1/stone|bronze|2.2|f:stand;woman;L=hold;R=low;l=ball;bun;fat=1.15 d:.8,1,5,.2@-.1,-.6,.7
Oceanide|b.4,1.4/stone|bronze|2|f:kneel;woman;L=up;R=head;fat=1.45;long
Sirene|r.8,1.2/stone|stone|2|f:sit;woman;L=head;R=hip;long q:1.7,.3@.6,0,.8,3.1,1
Meisje uit Crete|c.7,.8/stone|bronze|1.9|f:firm;woman;robe;L=side;R=side;long
Anna Ancher|b.3,.9/stone|bronze|1.9|f:stand;woman;robe;hat=brim;L=hold;l=palette;R=down
Assia|c.5,.9/stone|bronze|2|f:stand;woman;L=down;R=down;bun
Ursula|c.6,.8/stone|steel|2|f:stand;woman;robe;L=down;R=hip;long
Dunja IV|c1,.7/stone|bronze|2|e:.35,1.3,.8@0,0,1,0,1.3
April|b.5,1/stone|stone|1.9|f:arch;woman;L=head;R=head;long
Opschik|b.5,1/stone|stone|1.9|f:stand;woman;L=head;R=chin;bun;skirt
In de zon|b.4,1.5/stone|stone|2.1|f:recline;woman;L=lean;R=knee;hat=brim
Marie-Lou|b.5,1/stone|bronze|2.2|f:stand;woman;L=down;R=down;fat=1.35;bun
Dames|b.4,1.5/stone|bronze|1.9|f:stand;woman;robe;L=hip;hat=brim@0,-.45,.4,.3,1.9 f:stand;woman;robe;R=chin;bun@0,.5,.4,-.3,1.85
Staand meisje|c.5,.8/stone|bronze|1.8|f:stand;woman;L=back;R=back;long
Grote zittende|b.6,1.3/stone|bronze|2.3|f:sit;woman;L=knee;R=knee;block;bun
Grote Badende|b.5,1.2/stone|stone|2.3|f:bend;tip=.6;woman;L=low;R=knee;long
Badenden|b.3,2/sky|stone|1.8|f:walk;woman;L=up;R=side@0,-.6,.1,.3,1.8 f:stoop;woman;L=low;R=low;bun@.3,.5,.1,-.4,1.8
Badende Kinderen|c.4,1.8/sky|bronze|1.2|f:run;L=side;R=up@.3,-.4,.4,.4,1.2 f:squat;L=low;R=low;curls@-.3,.3,.4,-.5,1.2 f:stand;L=up;R=up@-.4,-.6,.4,1,1.1
La Délaissée|b.4,1.4/stone|bronze|2|f:curl;woman;L=knee;R=head;long;nod=.08
Huiselijke zorgen|c.3,1/stone|bronze|2.1|f:stand;woman;robe;L=chest;R=chest;bun;tip=-.1;fat=1.15
Twee zwangere vrouwen|b.3,1.6/stone|stone|1.9|f:stand;woman;robe;L=hold;R=back;bun@0,-.5,.3,.3,1.9 o:.28,-.44,2.3,.3 f:stand;woman;robe;R=hold;L=back;long@0,.5,.3,-.3,1.9 o:.28,.44,2.3,.3
Arbeider|b.5,1/stone|iron|2.1|f:wide;L=hip;R=hold;r=hammer;hat=cap;fat=1.15
Bomslachtoffer|b.5,2/stone|patina|2.1|f:lie;L=side;R=up;curls
De profeet|c.5,.9/stone|iron|2.5|f:walk;robe;beard;R=up;L=hold;l=staff;thin;fat=.8 l:-.2,0,3.2,.2,.5,2,.04
De kardinaal|c.3,1.2/stone|bronze|2.2|f:firm;robe;cape;armless;hat=mitre;fat=1.25
Sint-Franciskus|c.6,.8/stone|bronze|2|f:stand;robe;bald;beard;L=side;R=side;l=bird;r=bird
Sibilla|c.5,.9/stone|bronze|2|f:sit;woman;robe;hat=hood;L=knee;R=chin;block
Orpheus|c.6,1/stone|bronze|2.3|f:stand;L=hold;R=chest;curls;l=lute l:.3,.3,2.6,.5,1,4.2,.05 l:.3,.6,2.6,.5,1.3,4.1,.05
Staande man|b.4,.8/stone|iron|2.1|f:firm;L=down;R=down;bald
Heroïsch torso|q1.2,.8/stone|bronze|2.6|f:firm;torso;headless;armless;fat=1.2@0,0,-.9,0,2.6
Torso|q1.1,.8/stone|stone|2.4|f:firm;torso;headless;armless@0,0,-.8,0,2.4
Vrouwentorso|q1.2,.7/stone|white|2.4|f:firm;torso;headless;armless;woman@0,0,-.8,0,2.4
Fragment|q1,1/stone|steel|2.6|f:stoop;torso;headless;armless@0,0,-1,0,2.6 c:.3,0,1,.3,1.1,.24,12
Abstract naakt|q1,.7/stone|white|2|o:0,0,1.8,.4,.8,.45 o:.1,0,2.9,.3,.6,.35 o:.02,.02,3.7,.2,.28
Graflegging|b.4,2.2/stone|bronze|1.8|f:lie;L=side;R=down;beard@-.2,0,1,0,1.8 b:-.6,0,.4,2.4,1,.6#stone f:bend;tip=.7;robe;L=low;R=low@-.8,-1,.4,1.4,1.7 f:stoop;robe;hat=hood;L=low;R=low@.3,1,.4,-1.7,1.7
Kruisiging|-|bronze|1.7|k:4.4,2.2,.16@0,0,0#iron f:hang;L=side;R=side;beard@.16,0,1.6,0,1.5
Pieta|b.5,1.7/stone|bronze|2|f:sit;woman;robe;hat=hood;L=hold;R=hold;block f:lie;L=down;R=side;beard@.6,.9,1.4,1.57,1.6
Wandelende zusters|b.3,1.7/stone|bronze|1.8|f:walk;woman;robe;hat=hood;L=chest;R=chest@0,-.4,.3,0,1.8 f:walk;woman;robe;hat=hood;L=hold;R=chest;l=book@-.2,.5,.3,0,1.8
Gevecht van Jacob met de Engel|b.5,1.5/stone|bronze|2|f:lunge;tip=.6;wings;L=fwd;R=up@-.4,0,.5,0,2 f:lunge;tip=.5;beard;L=low;R=fwd@.6,.1,.5,3.1,1.9
L'ange au Calice|c.5,.9/stone|stone|2.1|f:stand;wings;robe;long;L=hold;R=hold;l=glass
Manifestanten|b.3,2.6/stone|iron|1.7|f:walk;R=up;L=down@.4,-.9,.3,0,1.7 f:walk;L=up;R=up@.5,0,.3,0,1.75 f:walk;L=up;R=hip@.3,.9,.3,0,1.7 f:walk;R=up;r=flag@-.5,-.4,.3,0,1.7 f:walk;L=up;woman;long@-.5,.5,.3,0,1.65
Zes personages|b.4,2.6/stone|bronze|1.7|f:firm@.4,-1,.4,.2,1.8 f:firm;woman;robe@.4,-.4,.4,0,1.6 f:firm;robe@.4,.2,.4,0,1.9 f:firm;coat@.4,.8,.4,0,1.7 f:firm;woman@-.3,-.6,.4,0,1.9 f:firm;cape@-.3,.5,.4,0,2
Twee zittende figuren|b.5,2/stone|bronze|2|f:sit;L=knee;R=side;fat=1.1;block@0,-.5,.5,0,1.9 f:sit;woman;L=side;R=knee;fat=1.1;block@0,.6,.5,0,1.8
Two reclining figures|b.3,2.6/stone|bronze|2|f:recline;L=lean;R=knee@-.2,-.6,.3,0,2 f:recline;woman;L=head;R=lean;long@-.2,.7,.3,.3,1.9
Two figures for Middelheim|b.2,2.2/stone|grey|1.6|f:stand;coat;L=chest;R=low;fat=1.1;bald@0,-.5,.2,1.2,1.7 f:lean;coat;tip=.2;L=hip;R=chin;fat=1.1;bald@.1,.6,.2,-1.7,1.7
In betrekking staande figuren|b.5,1.6/stone|iron|2|b:0,-.5,.5,.3,.3,3,.5,.2,.2 b:0,.5,.5,.3,.3,2.6,.5,.2,-.3 o:0,-.5,3.7,.25 o:0,.5,3.3,.25 l:0,-.5,2.5,0,.5,2.2,.06
Ontmoeting VIII|b.4,1.6/stone|iron|2|b:0,-.5,1.4,.5,.9,1.6,.2,.3,.3 b:0,.6,1.3,.5,.8,1.4,.2,.25,-.3 l:0,-.8,.4,0,-.6,1.4,.05 l:0,-.3,.4,0,-.45,1.4,.05 l:0,.4,.4,0,.5,1.3,.05 l:0,.9,.4,0,.7,1.3,.05 b:.1,-.5,3,.25,.3,.3 b:.1,.6,2.7,.25,.3,.3
Pointing Figure with a Child|b.3,1.6/stone|bronze|2|f:wide;L=point;R=hip;fat=1.3@0,-.3,.3,0,2 f:stand;L=up;fat=1.2@.3,.7,.3,.3,1.1
Zittend koppel|b.45,1.8/stone|bronze|1.8|f:sit;coat;L=side;R=knee@0,-.4,.1,.1,1.8 f:sit;woman;skirt;R=knee;L=knee;long@0,.4,.1,-.1,1.7
Romeo en Julia II|c.5,1.4/stone|bronze|1.9|f:stand;L=side;R=up;tip=.12@-.3,0,.5,0,1.95 f:stand;woman;robe;L=up;R=side;long@.45,.05,.5,3.1,1.8
Madek|c.6,1/stone|bronze|2.1|f:hang;L=side;R=side;hat=helmet;fat=1.2@0,0,1,0,2.1
Lucifer|c.8,1/stone|iron|2.2|f:fall;wings;L=side;R=up;hat=horns
Arcangel|c1,.9/stone|steel|2|f:stand;wings;long;R=up;r=sword;L=hold;l=shield
Opzij|b.3,1/stone|bronze|2|f:lean
Yayoi|b.2,1.6/stone|red|2|o:0,0,1,.9,.8 o:.7,-.2,1.3,.12#white o:.5,.5,1.4,.12#white o:-.2,.6,1.6,.12#white o:.2,-.6,1.5,.12#white o:0,0,1.95,.35,.3#green
Envelope|b.3,1.4/stone|bronze|2|h:.7,2,2,.2,.35 o:0,0,1.3,.5,.9
De Drempel|b.3,2/stone|bronze|2|g:1.6,2.7,.3,.4#stone f:stand;woman;robe;L=side;R=hip;hat=scarf;fat=1.2@.1,0,.3,0,1.7
De Zuil|-|gold|2|c:0,0,0,.5,.8,.35 o:0,0,1,.45,.3 c:0,0,1.2,.35,.9,.5 o:0,0,2.3,.5,.35 c:0,0,2.5,.45,1,.2 o:0,0,3.7,.3
Pliney's Sorrow|q1.1,1/stone|ink|2|v:eagle;open@0,0,1.1,0,1.7 x:16,.8,.6,4,.05,.3@0,0,1.1
Biforma|b.4,1.2/stone|white|2|o:-.3,0,1.4,.6,1 o:.45,0,1.7,.45,1.2
Grafmonument|b.4,1.5/stone|stone|2|n:1.3,1.8,.4,1,2@0,0,.4 c:.6,0,.4,.3,.3
Leonardo Swirl|b.2,2/stone|steel|2|h:1.5,3.2,3,.1,.3 h:1.2,2.6,2.5,.06,.2@0,0,.2,1.5,1#white
Born of Landscape Linoleum|-|red|2|b:-.6,0,0,1.6,1.4,.9#red b:.4,.5,.9,1,1.2,.7#gold c:-.5,-.5,.9,.35,1.2,.35,12#blue b:.6,-.6,0,.8,.8,1.6#green o:.3,.5,1.9,.35#white
Sphairos|b.2,1.6/stone|pink|2|o:0,0,1.3,1.1,1 l:-.9,-.3,1.5,.9,.6,2.6,.3,.25 l:.3,-.9,.9,-.6,.8,2.4,.28,.2
Freie Form|b.2,1.6/stone|lilac|2|l:-.8,0,.3,-.2,.3,1.8,.34,.4 l:-.2,.3,1.8,.9,-.2,2.2,.4,.28 l:.9,-.2,2.2,.5,-.4,1,.28,.35
Storm|b.5,1.4/stone|bronze|2|w:1.8,2,.5,1.4,.12 w:1.4,2.4,.4,1.8,.1@-.4,0,.5,.5,1
Shouting is Breathing|-|sky|2|t:0,0,1.6,1.5,.09 t:.3,0,1.5,1.1,.09 t:.6,0,1.4,.7,.09 l:0,0,0,0,0,.2,.2
Modelhäuser Typ Bomarzo|-|white|2|b:0,-1.1,0,1.5,1.3,1.8,1.5,1.3,0,.25 b:0,-1.1,1.8,1.6,1.4,.9,1.6,.05,0,.25#brick b:.2,1.1,0,1.5,1.3,1.8,1.5,1.3,.4,-.3 b:.2,1.1,1.8,1.6,1.4,.9,1.6,.05,.4,-.3#red
Romeinse straat|-|stone|2|b:0,0,0,4.4,2,.18#grey c:-1.5,-.8,.18,.25,1.6,.22 c:-.3,-.8,.18,.25,.8,.24 c:1,.8,.18,.25,2.1,.22 b:.9,-.7,.18,.7,.4,.4
Bos van metaal|-|steel|2|x:26,4,1.6,6,.05,.12 x:14,3,1.6,8,.08,.1#rust
Beam Drop|-|rust|2|x:58,8,5.2,23,.16,.62 b:0,0,0,11.5,11.5,.16#stone
Piéce à Conviction|-|steel|2|b:0,0,0,2.2,1.2,.6#stone o:0,0,1.2,.7,.6 l:-.8,0,.7,.8,0,2.2,.05
Constructie|b.1,1.6/stone|stone|2|b:0,0,0,1.4,1.1,1.1 b:.05,0,1.14,1.35,1.1,.8 b:-.02,0,1.98,1.4,1.1,1.2
De familie Desmet in de hemel|-|stone|2|r:.7,1.6,3@0,-1 r:.6,1.3,5@.3,0 r:.5,1,7@.1,.9 o:0,-1,1.9,.3 o:.3,0,1.55,.26 o:.1,.9,1.2,.2
Disziplin der Subjektivitat|-|pink|2|l:0,-.25,0,0,-.2,1.2,.17,.2 l:0,.25,0,0,.2,1.2,.17,.2 b:0,0,1.1,.7,1.1,1.5 b:.1,0,2.6,.5,.5,.1#ink l:0,-.6,2.4,.5,-.5,1.4,.14 l:0,.6,2.4,.5,.5,1.4,.14
One minute sculpture|b.5,1.2/white|white|2|f:bend;tip=1.2;L=low;R=side;l=basket
Equa-Tria nr 23|b.2,1.4/stone|steel|2|b:0,0,.2,1.5,.12,2.6,.02,.12 b:0,0,.2,1.5,.12,2.6,.02,.12,1.57 b:0,0,2.8,.02,.1,1.2,1,.1,.8
Geboorte|b.5,1.5/stone|white|2|o:0,0,1.3,1,.8 o:.7,.1,1.3,.45 t:0,0,1.3,1.05,.14,1.3
Groot zeil|b.4,1.6/stone|steel|2|w:2.4,4.4,.5,.5,.06 l:0,-1.2,.4,0,-1.2,5,.06
La folie du geste|c.4,.9/stone|red|2|l:0,0,.4,.5,.2,2,.1 l:.5,.2,2,-.8,-.4,2.6,.1 l:-.8,-.4,2.6,.7,.7,3.6,.1 l:.7,.7,3.6,-.2,-.8,4,.1,.03
Lichtleven|b.4,1.2/stone|steel|2|c:0,0,.4,.35,3.4,.1,12 t:0,0,2,.8,.05,.4#gold t:0,0,2.8,.6,.05,-.4#gold
Mediterranean|b.4,1.8/stone|iron|2|h:.9,1.6,1.3,.14,.9 l:-1.2,0,.9,1.3,.2,2.2,.13
Odyssey|b.2,1.8/stone|iron|2|b:0,0,1.3,1.1,1.1,1.1,1.1,1.1,.5,.6 l:0,0,.2,0,0,1.4,.12 b:.8,.6,.2,.7,.7,.7,.7,.7,.3
One and a half|-|white|2|t:0,0,1.3,1.2,.2 t:.6,1.4,.8,.7,.2,1.57,0,.5
Sun Disk/Moon Shadow|-|ink|2|c:0,-.9,0,.1,1.6 t:0,-.9,2.3,.9,.18 n:1.4,3.2,.15,1,0@.3,.9 b:.1,.2,0,.4,.5,2.6
Vertikaal dubbele kubus|b.2,1.2/stone|steel|2|b:0,0,.2,1,1,1.6,1,1,0,.1 b:.15,0,1.9,1,1,1.6,1,1,.4,-.1
Vertikaal - Lyrisch - Wit|-|white|2|b:0,0,0,.5,.5,4.2,.25,.25,.3 w:.9,2,.3,1,.08@.3,0,1.4 l:0,0,3,.9,.3,4.4,.09
Zonnewagen|-|rust|2|t:0,-.6,.7,.7,.08,1.57,1.57 t:0,.6,.7,.7,.08,1.57,1.57 l:0,-.6,.7,0,.6,.7,.07 c:0,0,1.6,1,.08,1,16#gold l:0,0,.7,0,0,1.6,.07 l:0,0,.7,1.9,0,.5,.06
Monument Slachtoffers V-bommen|b.3,2/stone|iron|2|l:-1.4,0,2.4,1.5,0,3.2,.26,.08 l:-.6,-1.1,2.7,-.6,1.1,2.7,.1 l:-1.3,0,3,-.1,0,3.4,.13 b:0,0,.3,.3,.3,2.3
Gedenkteken slachtoffers V-Bommen|b.3,2.4/stone|steel|2|n:2,1.6,.3,2,4 l:-.2,0,1.9,.9,0,4.2,.2,.03#iron l:.1,-.6,2.6,.1,.6,2.6,.07#iron
"L"|b.4,1.2/stone|white|2|o:0,0,1.6,.4,1.3 o:.8,0,.7,.9,.32 o:.1,0,3,.28
Burgemeester Lode Craeybeckx|q1.3,.8/stone|bronze|2|z:;glasses t:-.1,0,2.2,.9,.06,1.57#gold
Demeure nr 4 Lanleef|b.2,2/stone|bronze|2|b:0,-.8,.2,.5,.6,2.2,.4,.4 b:0,.8,.2,.5,.6,2.5,.3,.5 b:.1,0,2.1,.6,2,.6,.5,1.2 o:0,0,3.1,.4
Drieklank|c.5,1/stone|gold|2|l:0,0,.5,.7,0,2.9,.22,.12 l:0,0,.5,-.4,.6,2.9,.22,.12 l:0,0,.5,-.4,-.6,2.9,.22,.12 o:.1,0,1.5,.35
Fenster|-|stone|2|b:0,-.8,0,.3,.25,3.6 b:0,.8,0,.3,.25,3.6 b:0,0,3.4,.3,1.85,.25 b:0,0,1.9,.3,1.4,.16
PRANK: antic|-|rust|2|x:9,2.6,.9,3,.1,.2#iron b:0,0,2.1,1.9,1.5,.14,1.9,1.5,.2,.1 o:.2,-.3,2.6,.35#white o:.1,.4,2.5,.3#pink
Les murs ont des oreilles|-|brick|2|b:0,0,0,.5,2.8,1.9 t:.3,-.7,1.2,.3,.1,1.57#pink o:.35,-.7,1.15,.12#pink t:.3,.7,1.2,.3,.1,1.57#pink o:.35,.7,1.15,.12#pink
Niet-menselijke vorm|b.5,1/stone|patina|2|l:0,0,.5,.3,0,2,.3,.45 l:.3,0,2,-.5,.1,3.2,.4,.2 l:.2,0,2,1,-.2,2.9,.25,.08
O Indio e a suassuapara|b.5,1.8/stone|bronze|2|f:kneel;L=fwd;R=hold;hat=feather@-.4,0,.5,0,1.9 a:deer;lie@.6,0,.5,1.57,1.5
Place|-|bronze|2|b:0,0,0,1.5,1.5,1.5 b:0,0,1.5,1.7,1.7,.12
Raised Elevation|-|red|2|b:0,0,0,2.4,.3,2.2,.3,.3 b:.6,.8,0,2,.25,1.6,.4,.25,.5#gold b:-.5,-.8,0,1.8,.25,2.8,.2,.25,-.4#blue
Schalenboom|c.4,.8/stone|steel|2|l:0,0,.4,0,0,3.6,.12,.06 o:0,0,1.5,.8,.14 o:.1,0,2.3,.65,.12 o:-.05,0,3,.45,.1 o:0,0,3.6,.28,.08
Telling no Lies|-|blue|2|f:sit;L=knee;R=knee;fat=1.3;bald;block@0,0,0,0,2.2 o:.5,0,3.1,.3#red
The Passage of the Hours|-|white|2|g:1.8,2.8,.2@-.8 g:1.8,2.8,.2@0 g:1.8,2.8,.2@.8 o:0,0,1.2,.3#gold
A contre coeur|b.3,1/stone|bronze|1.8|f:stand;bald;L=chest;R=chest;fat=1.35;nod=-.03 o:0,0,3.4,.4,.35
Aan Victor Servranckx|b.3,1.4/stone|steel|2|c:0,0,.3,.6,.5,.6,14 c:0,0,.8,.35,1.7,.35,14#red t:0,0,2.6,.55,.12,0 b:.3,0,.8,.4,.1,1.9#ink
Barca d'Oro|b.5,1.6/stone|gold|2|u:3.6,1,.6,0,0@0,0,1 l:0,0,.5,0,0,1.2,.12#stone o:.2,0,1.9,.3#white
Beweging II|b.3,1.4/stone|steel|2|w:1.6,2.4,.5,2,.05 w:1.6,2.4,.5,2,.05@.4,0,.3,.6,1
Beweging|c.5,.9/stone|white|2|h:.6,2.6,1.6,.17,.2
Cantate Domino|b.3,.9/stone|bronze|2|l:0,0,.3,0,.7,2.1,.09 l:0,0,.3,0,-.7,2.1,.09 l:0,.7,2.1,0,0,1.5,.09 l:0,-.7,2.1,0,0,1.5,.09 l:0,0,1.5,0,.5,4,.09,.03 l:0,0,1.5,0,-.5,4,.09,.03
Concave & Exterior|b.3,1/stone|bronze|2|c:0,0,.3,.35,1,.6,12 c:0,0,1.3,.6,.9,.3,12 c:0,0,2.2,.3,.8,.55,12 c:0,0,3,.55,.6,.2,12
De Grote Vonk|c.5,.9/stone|bronze|2|x:20,3,.3,11,.13,.55
De Witte Vlam|b.4,1/stone|white|2|l:0,0,.4,.3,.2,1.7,.5,.45 l:.3,.2,1.7,-.1,-.1,3.1,.45,.2 l:-.1,-.1,3.1,.2,0,4,.2,.01
De grote ammoniet|b.4,1/stone|stone|2|t:0,0,1.7,1.2,.28,1.57,0,.8 t:0,.1,1.7,.7,.2,1.57,0,.9 o:0,.1,1.7,.35,.35,.35
Eindeloze kronkel|b.9,1.2/stone|stone|2|t:0,-.5,1.8,.8,.2,1.2,.3 t:0,.5,1.9,.8,.2,1.9,-.3
Kolom|-|stone|2|c:0,0,0,.45,3.6,.36,12 b:0,0,3.6,1,1,.25
Laatste Bolwerk|-|brick|2|b:0,0,0,2.6,2.6,1.2,2.2,2.2 b:-.8,-.8,1.2,.5,.5,.5 b:.8,-.8,1.2,.5,.5,.5 b:.8,.8,1.2,.5,.5,.5 b:-.8,.8,1.2,.5,.5,.5 b:0,0,1.2,1,1,1.5,.8,.8
Nacht - Weefsel|b.2,1.4/stone|ink|2|b:0,0,.2,1,1.5,2.2,1,1.5,.2 b:.52,0,.5,.05,1.1,.1#steel b:.52,0,1,.05,1.1,.1#steel b:.52,0,1.5,.05,1.1,.1#steel
Projet pour un jardin|-|blue|2|c:-.9,0,0,.3,.9,.3,12 c:0,0,0,.3,.9,.3,12#red c:.9,0,0,.3,.9,.3,12#gold l:-.9,0,1.1,.9,0,1.1,.04#steel
Bidon Blue|-|blue|2|c:0,0,0,.45,1.3,.45,14 c:0,0,.4,.48,.07,.48,14#sky c:0,0,.85,.48,.07,.48,14#sky l:-1.4,0,0,-1.4,0,3.4,.05#steel l:-1.4,0,3.4,0,0,3.4,.05#steel l:0,0,1.3,0,0,3.4,.01#ink
Roodhuid|b.4,1/stone|red|2|b:0,0,.4,.5,.7,2,.3,.5,.1 b:.05,0,2.4,.45,.45,.7,.35,.35 l:-.2,0,3,-.5,.2,4,.08,.01#white l:-.2,0,3,-.5,-.2,4,.08,.01#white
Sculptuur|b.4,1/stone|stone|2|o:0,0,1.1,.7,.7 o:.15,.1,2.1,.5,.6 b:-.1,0,2.5,.6,.5,.9,.3,.6,.6
Skulptuur S 30|b.2,1.3/stone|steel|2|b:0,0,.2,.9,.9,.5 b:.2,0,.7,.9,.9,.5,.9,.9,.3 b:0,.2,1.2,.9,.9,.5,.9,.9,.6 b:.1,0,1.7,.9,.9,.5,.9,.9,.9 b:0,0,2.2,.9,.9,.5,.9,.9,1.2
Stenen boek|q1,1.1/stone|stone|2|b:0,-.45,1,1.1,.9,.16,1,.85,0,.1 b:0,.45,1,1.1,.9,.16,1,.85,0,.1 b:0,-.43,1.15,1,.8,.1#white b:0,.43,1.15,1,.8,.1#white
Toren der Stilte|-|grey|2|s:8,1.1,1.1,.55,.12,.9
Vrouwelijke rots|b.4,1.3/stone|stone|2|b:0,0,.4,1,1.2,.8 b:.1,0,1.2,.7,.9,.7,.7,.9,.2 b:0,.05,1.9,.8,1,.6 b:0,0,2.5,.45,.45,.6,.4,.4,.3
Zo kwam ze in mijn wereld met een oogopslag|-|sky|2|c:0,0,0,.08,2.2 o:0,0,2.7,.55,.4,.8#white o:.4,0,2.7,.25#blue o:.58,0,2.7,.11#ink l:0,-.8,3,0,.8,3,.05#rust
Zonnesculptuur|-|steel|2|l:0,0,0,0,0,2.4,.12 c:0,0,2.4,.1,.1 t:0,0,3.1,.7,.07#gold l:0,-1.2,3.1,0,1.2,3.1,.04#gold l:0,0,2,0,0,4.3,.04#gold l:0,-.8,2.3,0,.8,3.9,.04#gold l:0,.8,2.3,0,-.8,3.9,.04#gold
Het Zwarte Schaap|b.2,1.4/stone|ink|2|a:sheep o:-.1,0,1.9,.35,.25,.3
Windzoeker III|-|steel|2|l:0,0,0,0,0,4.2,.07 b:.7,0,3.5,1.3,.04,.5,.7,.04#red l:-1,0,3.8,1,0,3.8,.04 o:-1,0,3.8,.14 t:0,0,4.3,.35,.03,0
1/24x23x22x...x1|-|white|2|s:10,1.4,1.4,.3,0,.88
Wijds gebaar voor een maximumruimte|b.4,1/stone|bronze|2|l:0,0,.4,0,0,2,.15 l:0,0,2,.4,2,3.4,.17,.03 l:0,0,2,-.4,-2,3.2,.17,.03 l:0,0,2,1.4,-.2,3,.13,.03
Mama|-|pink|2|o:0,0,1.2,1.1,1 o:.2,0,2.6,.6,.6 o:.9,-.4,1.3,.35 o:.9,.4,1.3,.35 o:-.3,0,.35,1.2,.35
Volubilis|-|blue|2|h:.6,3,1.3,.1,.9 o:.9,.2,3.2,.3,.15#lilac c:0,0,2.6,.05,.5,.5,10#lilac
Moira en feuille morte|b.4,1/stone|bronze|2|f:stand;woman;L=wave;R=back;long;tip=.2 w:1.2,1.6,.3,.7,.04@-.5,0,1.4,.3,1#rust
Bow Knot|b.3,1.3/stone|red|2|t:0,-.75,1.9,.65,.18,1.57,.3 t:0,.75,1.9,.65,.18,1.57,-.3 o:0,0,1.9,.4 l:0,0,1.7,0,-.7,.3,.18 l:0,0,1.7,0,.7,.3,.18
Walhalla|-|patina|2|c:0,0,0,1.3,.3,1.3,14#stone o:0,0,1.4,1.1,1 f:stand;L=up;R=up@0,0,2.4,0,1.5#gold
Survival|b.2,1.3/stone|rust|2|t:0,0,1.3,1,.14 f:hang;L=up;R=side@0,0,.5,0,1.1#steel
Going With The Flow|-|steel|2|w:2.6,.9,.45,1.6,.07@0,0,.3 w:2.6,.8,.45,1.6,.07@0,0,1.5,.2,1#blue w:2.4,.7,.45,1.6,.07@0,0,2.6,.4,1
Metal Black Stilthouse|-|ink|2|x:16,3,1.3,13,.05,.12 b:0,0,2.6,1.9,1.9,1.5,1.9,1.9,.3,.08 x:26,1.8,1.3,31,.05,.5@0,0,2.8
Oerkrachten|b.3,1.8/stone|stone|2|r:.9,2.2,14@0,-.5 r:.8,2.8,19@.2,.6 l:0,-1,1.9,.2,1.2,2.5,.25,.15#rust
De Klassieke Voortuin|-|white|2|c:-1,-.9,0,.24,2,.2 c:-1,.9,0,.24,1.3,.2 b:.4,0,0,1,.8,.5 o:.4,0,.9,.4#leaf o:1,1,.35,.35#leaf z:crown@-1,-.9,2,0,1
Peter de Grote|q1.4,.9/stone|bronze|2.3|f:stand;coat;long;L=hip;R=point;hat=feather;l=rest
Polderpoort|-|rust|2|b:0,-1.3,0,.5,.5,4,.4,.4,0,.1 b:0,1.3,0,.5,.5,4.4,.4,.4,0,-.1 l:0,-1.6,3.6,.1,1.8,4.1,.2
Poort van Kapellen|-|rust|2|g:3,4.2,.35,.5 m:K,1,.1@.3,0,1#steel
graaf Ferdinand de Baillet-Latour|q1.8,1.1/stone|bronze|2|f:stand;coat;hat=top;R=hold;r=staff;L=chest
Dageraad|b.3,1.2/stone|gold|2|f:arch;L=up;R=up t:-.4,0,2.9,1.2,.07,1.57,0,.5
Dead Skull|q.6,1/stone|white|2|o:0,0,1.6,.85,.8,.7 b:.3,0,.7,.7,.8,.5 o:.68,-.3,1.6,.22#ink o:.68,.3,1.6,.22#ink o:.8,0,1.25,.1#ink
Puff Marshie|-|white|2|o:0,0,1.3,1.3,1.1 o:.15,0,3,1.1,.9 o:1.1,-.4,3.1,.1#ink o:1.1,.4,3.1,.1#ink b:1.18,0,2.75,.05,.4,.05#ink o:0,-1.1,1.6,.3 o:0,1.1,1.6,.3
Monument Gedeporteerde Joodse Bevolking|-|stone|2|b:0,0,0,4,3,.25#grey b:-.7,0,.25,.7,2.4,3.8,.5,2 b:.2,-1,.25,.5,.5,2.2,.4,.4 b:.2,1,.25,.5,.5,2.2,.4,.4 b:.9,0,.25,.7,1.4,.2#white
Greening II|-|green|2|o:0,0,.9,1.2,.8 o:.6,.7,1.6,.6#leaf o:-.5,-.5,1.8,.7#leaf l:0,0,0,0,0,1,.3
heks|-|wood|1.9|f:stand;woman;robe;hat=point;L=hold;R=hold;r=staff;tip=.25
subrogatie|-|steel|2|b:-.5,0,0,.8,.8,2 b:.5,0,0,.8,.8,1.2,.8,.8,.4 b:.1,0,2,1.6,.6,.3,1.6,.6,.2
opwaarts|b.2,1/stone|steel|2|l:0,-.3,.2,.2,.5,2.2,.1 l:.2,.5,2.2,-.2,-.3,3.6,.1,.06 l:-.2,-.3,3.6,.1,.4,5,.06,.01
beeld van de vrede|c.8,1/stone|bronze|2|f:stand;woman;robe;L=up;R=down;l=bird;long
Panic Zone|-|gold|2|b:0,0,0,.2,2.6,2.6,.2,2.6,0,.25 b:0,0,0,2.6,.2,1.8,2.6,.2,.3,.2#ink m:P,1.2,.1@.6,0,.7#red
Belgie Vrij!|q1.7,1.5/stone|stone|2.1|f:lunge;L=up;R=hold;l=flag;hat=helmet;coat
Camille-Aimé Coquilhat|q2.5,1.6/stone|bronze|2.1|f:stand;coat;beard;hat=helmet;R=rest;r=rest;L=hip f:sit;woman;skirt;block;R=up@1.3,0,.3,0,1.5
Madonna|q1,.7/stone|white|1.6|f:stand;woman;robe;hat=halo;L=hold;R=chest;l=child
Beeld Moeder Zaligmakers|q1,.8/stone|cream|1.7|f:stand;woman;robe;cape;L=hold;l=child;R=low;hat=crown
Gans-rijder|b.5,1.8/stone|bronze|1.5|a:horse;run f:chair;hat=cap;R=up;L=hold;r=bird@-.1,0,2.5,0,1.5
Ganzenrijders|b.3,1.8/stone|wood|1.5|a:horse;walk f:chair;coat;R=up;hat=brim@0,0,2.3,0,1.5 g:2.6,4.6,.14@.9
Bomannen|-|red|1.5|f:walk;hat=top;L=hip@0,-.9,0,0,1.5 f:walk;hat=top;R=wave@.3,0,0,0,1.5#blue f:walk;hat=top;L=up@0,.9,0,0,1.5#gold
De Antwerpse Fluisteraar|b.2,1/stone|bronze|1.9|f:stoop;tip=.3;coat;L=chin;R=back;hat=brim
Cromwell-Tank|b.4,5/stone|green|2|b:0,0,1,6,1.7,1.1,5.4,1.7 b:0,-1.1,.4,6.2,.55,1.3,5.4,.55#iron b:0,1.1,.4,6.2,.55,1.3,5.4,.55#iron b:-.2,0,2.1,2.3,1.9,.8 l:.9,0,2.5,4.2,0,2.6,.12,.1#iron c:-.6,.4,2.9,.3,.12#iron
M108 Houwitser|b.3,5/stone|green|2|b:0,0,.8,5.6,1.7,.9 b:0,-1.1,.3,5.6,.5,1.1,5,.5#iron b:0,1.1,.3,5.6,.5,1.1,5,.5#iron b:-.9,0,1.7,2.6,2.1,1.1,2.2,1.8 l:.3,0,2.3,2.5,0,2.6,.15,.12#iron
De Literatuurspeler|b.2,1.3/stone|bronze|1.9|f:run;L=side;R=hold;r=book o:.9,.2,.45,.24#white
Pater Damiaan|q1.5,.8/stone|bronze|2|z:brim;beard;glasses
Kijkgleuf|-|rust|2|b:0,-.75,0,.4,1.2,3 b:0,.75,0,.4,1.2,3 b:0,0,2.6,.4,.3,.4
Boodschap|n2,1.3/stone|stone|1.3|f:stand;wings;robe;R=point;long@.3,-.3,.2,.6,1.1 f:knees;woman;robe;L=pray;R=pray@.3,.35,.2,-.6,1.1
Bezoeking|n2,1.3/stone|stone|1.3|f:stand;woman;robe;L=side;R=fwd;hat=hood@.3,-.35,.2,1.2,1.1 f:stand;woman;robe;L=fwd;R=side;hat=scarf@.3,.35,.2,-1.2,1.1
Kerstmis|n2,1.3/stone|stone|1.3|f:knees;woman;robe;L=pray;R=pray@.3,-.4,.2,.9,1 f:stand;robe;beard;R=hold;r=staff@.3,.4,.2,-.6,1.1 b:.5,0,.2,.4,.25,.2#wood o:.5,0,.45,.09#gold
Opdracht|n2,1.3/stone|stone|1.3|f:stand;robe;beard;hat=mitre;L=hold;R=hold@.3,-.35,.2,.9,1.1 f:stand;woman;robe;L=hold;l=child@.3,.35,.2,-.9,1.05
Vinding|n2,1.3/stone|stone|1.3|f:sit;block;L=up;R=knee@.3,0,.2,0,.9 f:stand;robe;beard;L=chin@.3,-.45,.2,.6,1.05 f:stand;robe;hat=hood;R=chest@.3,.45,.2,-.6,1.05
Doodstrijd|n2,1.3/stone|stone|1.3|f:knees;robe;beard;long;L=pray;R=pray;nod=.05@.2,0,.3,0,1.1 r:.3,.4,5@.3,.45,.2
Geseling|n2,1.3/stone|stone|1.3|c:.25,0,.2,.1,1.7 f:stand;L=back;R=back;beard;long;tip=.2@.42,0,.2,0,1.05 f:stand;R=up@.3,-.5,.2,1.2,1
Doornenkroning|n2,1.3/stone|stone|1.3|f:sit;block;cape;beard;hat=thorn;L=knee;R=hold;r=staff@.25,0,.2,0,1.15
Tenhemelopgenomen|n2,1.3/stone|stone|1.3|f:hang;woman;robe;L=side;R=side;long@.3,0,.75,0,1.05 o:.3,-.25,.6,.25,.15#white o:.3,.25,.6,.25,.15#white
Kroning|n2,1.3/stone|stone|1.3|f:knees;woman;robe;hat=crown;L=pray;R=pray@.3,0,.2,0,1.1 f:sit;robe;beard;R=side;block@.25,-.45,.3,.5,1
Pinksteren|n2,1.3/stone|stone|1.3|v:dove;open@.2,0,1.6,0,.9#white f:stand;robe;L=up@.3,-.4,.2,.2,.9 f:stand;woman;robe;L=pray@.35,0,.2,0,.9 f:stand;robe;beard;R=up@.3,.4,.2,-.2,.9
Hemelvaart|n2,1.3/stone|stone|1.3|f:hang;robe;beard;long;L=up;R=up@.3,0,.95,0,1 f:knees;robe;L=up@.4,-.4,.2,.5,.8 f:knees;robe;R=up@.4,.4,.2,-.5,.8
Verrijzenis|n2,1.3/stone|stone|1.3|b:.3,0,.2,.5,.9,.4 f:stand;beard;cape;long;R=up;r=flag;L=down@.3,0,.6,0,1.1
Kruisweg|n2,1.3/stone|stone|1.3|f:stoop;tip=.6;robe;beard;hat=thorn;L=head;R=head@.3,0,.2,1.2,1.1 l:.3,-.7,1.1,.3,.6,1.9,.07#wood l:.3,.3,1.3,.3,.1,2.1,.07#wood
OLV van Gaverland|q1.2,1/stone|stone|1.7|f:stand;woman;robe;cape;hat=crown;L=hold;l=child;R=hold;r=staff
Christus aan het kruis|-|stone|1.7|r:1,.7,6@0,0,0#stone k:4.6,2.3,.17@0,0,.4#wood f:hang;L=side;R=side;beard;long;hat=thorn@.17,0,2,0,1.5
Fragmented Glow 2|-|steel|2|b:0,0,0,.25,1.1,1,.25,.9,0,.2 b:.1,.2,1.2,.25,1,1,.25,.7,.3,-.2 b:0,-.1,2.4,.25,.9,1.1,.25,.4,-.3,.2 b:.1,.1,3.7,.2,.6,.9,.2,.1,.2
Fragmented Glow|-|steel|2|b:0,-.6,0,.25,.8,2.6,.25,.5,.2,.1 b:.1,.5,0,.25,.9,1.9,.25,.3,-.3,-.1 b:0,.3,2.1,.22,.7,1.3,.22,.2,.4
Henry Luyten|q1.4,.9/stone|bronze|1.9|f:stand;coat;beard;hat=beret;L=hold;l=palette;R=fwd
Agora|-|stone|2|b:0,0,0,3,3,.3 b:0,0,.3,2.3,2.3,.3 b:0,0,.6,1.6,1.6,.3 o:0,0,1.3,.45#gold
't Boomke|-|rust|2|y:3.4,1,8,2
Monument van Cauwenbergh|q1.6,1/stone|bronze|2|z:;beard;moustache
Louis Van Couwenbergh|q1.5,.7/stone|bronze|1.9|z:cap;moustache
Backwards|-|red|2|t:0,0,1.2,1.1,.06,1.57 l:0,0,0,0,0,.12,.3 l:0,-.9,1.2,0,.9,1.2,.05 b:.1,0,1.1,.1,.5,.25#white
Voor alle seizoenen|-|leaf|2|y:3,1,2,1@0,-1.3 y:3.2,1,5,2@0,1.3 y:2.8,1,9,0@1.3,0
Battle|-|red|2|c:0,-.5,0,.08,2.6 c:0,.5,0,.08,2.6#blue l:0,-.5,2,0,.5,1.2,.06 l:0,.5,2,0,-.5,1.2,.06#blue
Honda|-|red|2|j:.36,1.35@0,0,.3,0,1.3 b:.1,0,1,.7,.35,.35 b:0,0,0,2,.9,.3#white
Heaven and Earth|-|sky|2|b:0,0,0,1.6,1.6,.9#rust b:0,0,1,1.2,1.2,2.4,.9,.9 b:0,0,3.5,1.5,1.5,.2
De Nor|-|ink|2|b:0,-1.1,0,2.2,.2,2.4 b:0,1.1,0,2.2,.2,2.4 b:-1,0,0,.2,2.4,2.4 b:0,0,2.4,2.5,2.5,.15 l:1,-.6,0,1,-.6,2.4,.05 l:1,0,0,1,0,2.4,.05 l:1,.6,0,1,.6,2.4,.05
Birdcalls|-|iron|2|l:0,0,0,0,0,2.6,.05 c:.15,0,2.3,.05,.35,.25 v:crow@0,0,2.6,0,1.1#ink
Lynch|b.3,1.6/stone|iron|2|l:-.6,0,.3,-.6,0,3.8,.1 l:-.6,0,3.8,.7,0,3.8,.09 l:.5,0,3,.5,0,3.8,.02 o:.5,0,2.6,.3,.5
WINGTIPsection STANDS|-|white|2|b:0,-.8,1.2,1.6,.14,2.4,.7,.14,0,.1 b:0,.8,1.2,1.6,.14,2.4,.7,.14,0,-.1 l:0,-.8,0,0,-.8,1.3,.06#red l:0,.8,0,0,.8,1.3,.06#red
Bali|-|red|2|h:1,4,1.5,.15,.5 l:.9,-.6,0,-.4,.8,4.6,.16#gold l:-.9,.6,0,.5,-.6,3.8,.16#blue
Under the Weather|-|blue|2|o:0,0,3.4,1.1,.45,.9#grey l:-.5,-.3,1.4,-.4,-.3,3.1,.02 l:0,.3,1.1,.1,.3,3.1,.02 l:.5,0,1.5,.6,0,3.1,.02 f:stand;coat;tip=.15;R=up;r=umbrella@0,0,0,0,1.3
Dialoog|b.3,2/stone|bronze|2|e:.5,1.2@0,-.8,.3,1.57,1 e:.5,1.2@0,.8,.3,-1.57,1
Erased|-|white|2|b:0,0,0,.3,2.2,2.6 b:.18,.3,.5,.05,1,.12#grey b:.18,-.1,1.1,.05,1.5,.12#grey b:.18,.2,1.7,.05,1.1,.12#grey
Galgenraaf|-|ink|2|l:0,-.7,0,0,-.7,3.4,.09#wood l:0,-.7,3.4,0,.8,3.4,.08#wood v:crow@0,.1,3.45,0,1.6
Monument Belgisch-Congo|s1.2,2.2/stone|stone|2|b:0,0,1.2,1,1,5.4,.7,.7 b:0,0,6.6,.7,.7,.7,.02,.02 b:.52,0,2.4,.06,.5,.8#patina
Gedenkzuil Oude Dokken|s.8,1.8/stone|stone|2|c:0,0,.8,.42,4,.32,12 b:0,0,4.8,.95,.95,.25 u:1.1,.5,.25,.9@0,0,5.05#patina
Gerard Walschap|q1.4,.7/stone|bronze|1.9|z:;glasses
Pol de Mont|q1.6,.9/stone|white|2|z:;beard;moustache
Jef van Hoof|q1.4,.8/stone|bronze|1.9|z:;moustache t:-.1,0,1.7,.5,.03,1.57,0,.5#gold
Jos van Eynde|q1.3,.7/stone|bronze|1.9|z:;glasses;moustache
Baron Isidoor Opsomer|q1.5,.9/stone|bronze|1.9|z:brim;moustache l:.1,.45,1.6,.3,.75,2.8,.02,.04#wood
Lode Baekelmans|n1.9,1.1/stone|stone|1.5|z:;moustache@.15,0,1,0,1.2#bronze
Victor Driessens|q1.5,1/stone|white|2|z:;curls l:.3,.5,1.5,.2,.7,2.3,.06#gold
Minerva|q1.5,1/stone|stone|2|f:stand;woman;robe;hat=helmet;R=hold;r=spear;L=hold;l=shield
Jacobus de Pelgrim|b.3,.9/stone|bronze|1.8|f:walk;robe;beard;hat=brim;R=hold;r=staff;L=chest
Over 't water|-|rust|2|w:3,1.2,.4,2,.1#blue u:2.2,.8,.4,1.8@.1,0,1.3,1.57,1
Movimiento en el mundo|b.4,1/stone|white|2|l:0,0,.4,.3,.4,2.4,.3,.34 l:.3,.4,2.4,-.2,-.3,4.2,.34,.05 l:0,0,.4,-.3,-.4,1.8,.28,.06
Hun doelgerichte zekerheid lag zongewijzerd vast|-|rust|2|c:0,0,0,1.3,.2,1.3,16#stone l:-.6,0,.2,.8,0,2.6,.12,.02 b:1,0,.2,.1,.3,.15 b:0,1,.2,.3,.1,.15 b:0,-1,.2,.3,.1,.15
De Fontein van Kallo|c.7,2.2/stone|bronze|1.5|c:0,0,.7,1,.05,1,14#sky f:arch;tip=-.2;L=hip;R=hold;coat;hat=cap l:.5,0,2,1.1,0,.8,.03#sky
Chantier|-|rust|2|b:0,0,1,2.6,1,1.1,2.9,1.2 t:-.8,-.6,.55,.5,.1,1.57,1.57 t:-.8,.6,.55,.5,.1,1.57,1.57 t:.9,-.6,.45,.4,.1,1.57,1.57 t:.9,.6,.45,.4,.1,1.57,1.57 l:1.1,0,1.9,1.9,0,3.2,.06 l:-1.2,0,2.1,-.2,0,3.3,.2,.34
Tango|b.3,1.5/stone|red|1.9|f:lunge;tip=.15;L=side;R=fwd;hat=brim;coat@-.3,0,.3,0,1.9#ink f:arch;tip=-.35;woman;skirt;L=fwd;R=side;long@.45,0,.3,3.14,1.8
De Schandpaal|s.7,1.6/stone|stone|2|c:0,0,.7,.25,2.6,.2,10 o:0,0,3.6,.35 l:0,-.5,2.4,0,.5,2.4,.05#iron
Schandpaal van Merksem|s.6,1.5/stone|grey|2|b:0,0,.6,.5,.5,2.7,.4,.4 b:0,0,3.3,.7,.7,.2 a:lion;sit@0,0,3.5,0,.7
WW III|-|green|2|b:0,0,.5,3.2,1.5,.9 c:-.9,-.8,0,.5,.3 b:-.2,0,1.4,1.5,1.2,.7#iron l:.5,0,1.8,2.6,0,2.2,.1#iron t:-1,-.8,.5,.45,.13,1.57,1.57#ink t:1,-.8,.5,.45,.13,1.57,1.57#ink t:-1,.8,.5,.45,.13,1.57,1.57#ink t:1,.8,.5,.45,.13,1.57,1.57#ink
50 jaar Huisvesting|b.3,1.5/stone|brick|2|b:0,-.5,.3,.9,.9,1.2 b:0,-.5,1.5,1,1,.7,1,.05#red b:0,.5,.3,.9,.9,1.9#cream b:0,.5,2.2,1,1,.7,1,.05#red m:50,.5,.06@.5,0,.5#gold
Ghosts|-|white|1.7|f:firm;robe;hat=hood;L=side;R=side;fat=1.1@0,-.8,0,.3,1.7 f:firm;robe;hat=hood;L=up;R=up;fat=1.1@.3,.6,0,-.3,1.5
Netje|b.3,.8/stone|bronze|1.5|f:stand;woman;skirt;hat=scarf;L=hold;l=basket;R=hip
Drakenhuismannetje|b.5,.9/stone|stone|1.1|f:squat;L=knee;R=knee;fat=1.5;bald;beard
Moge vrede heersen op aarde|-|white|2|b:0,0,0,.25,.25,2.6 b:0,0,2.6,.25,.25,.25,.02,.02 b:.14,0,.6,.02,.1,1.5#ink
Vrijheidsboom|n.9,1/stone|wood|2|y:4.4,1.4,12,1@-.9,0,0
Fonteinfiguur|c.6,1.1/stone|bronze|1.8|f:kneel;woman;L=hold;R=hold;l=glass;long l:.7,0,1.7,1.1,0,.6,.03#sky
Mahatma Gandhi|q1.2,.8/stone|bronze|1.95|f:walk;bald;glasses;R=hold;r=staff;L=down;fat=.78;skirt
Jubelfeesten|q1.6,1.3/stone|patina|2|f:stand;woman;robe;hat=wreath;L=up;l=flag;R=low
Hertoghe|-|gold|2|m:H,2.4,.2@0,0,0
Trots|b.4,1/stone|bronze|2.1|f:firm;L=hip;R=hip;tip=-.15;fat=1.15
FE|-|rust|2|m:FE,2.4,.2
Tribunes|-|wood|2|b:-1,0,0,.8,3,1.8 b:-.2,0,0,.8,3,1.2 b:.6,0,0,.8,3,.6
A 2020 Olympic Poststamp|-|white|2|b:0,0,0,.15,2.6,3 t:.12,-.7,2,.35,.06#blue t:.12,0,2,.35,.06#ink t:.12,.7,2,.35,.06#red t:.12,-.35,1.6,.35,.06#gold t:.12,.35,1.6,.35,.06#green
VVIIde olympiade 1920 Antwerpen|s1,2/stone|bronze|2.1|f:lunge;L=up;R=throw;tip=-.1 c:-.3,-1,4.3,.25,.06
Jan de Lichte|b.5,2/stone|bronze|2.1|f:wide;L=side;R=up;fat=1.25;cape;hat=brim;beard
OLV van de Vrede|q1.3,1/stone|white|1.9|f:stand;woman;robe;cape;hat=halo;L=hold;R=up;r=bird
High five|-|gold|2|b:0,0,0,.35,.6,1.1#gold b:0,0,1.1,.35,1.2,1.1 l:0,-.45,2.2,0,-.65,3.3,.13,.1 l:0,-.15,2.2,0,-.2,3.6,.13,.1 l:0,.15,2.2,0,.2,3.55,.13,.1 l:0,.45,2.2,0,.6,3.2,.13,.1 l:0,.6,1.4,0,1.2,2.2,.14,.1
Droom|b.4,1.6/stone|sky|2|f:lie;woman;L=head;R=down;long@-.3,0,.5,0,1.7 o:.1,0,1.6,.5,.15#white o:.6,.2,1.9,.35,.12#white
Groeten aan E. De Jaeck|-|rust|2|t:0,0,1.3,1.1,.09 l:0,-.9,.5,0,.9,2.2,.08 b:0,0,0,.6,.6,.25
Flat Field Works Variant 2 Two Sections|-|sky|2|b:0,-.9,0,.2,1.6,2 b:0,.9,0,.2,1.6,2#gold b:.5,0,0,1.2,2.6,.12#wood
Zuilenpaviljoen|-|white|2|c:1.3,0,0,.2,3 c:.4,1.24,0,.2,3 c:-1.05,.76,0,.2,3 c:-1.05,-.76,0,.2,3 c:.4,-1.24,0,.2,3 c:0,0,3,1.7,.25,1.7,16#stone c:0,0,0,1.8,.12,1.8,16#stone
Aan bouwmeester Appelmans|b.3,2.6/stone|stone|1.7|f:stand;coat;hat=cap;R=point;L=hold;l=scroll@-.5,-.5,.3,0,1.8 f:kneel;R=up;r=hammer;L=low@.5,.4,.3,-2.4,1.6 f:stoop;L=low;R=low@.3,-1,.3,2.4,1.6 b:.9,-.2,.3,.6,.9,.5
Florence 25 Jaar syndikale unie|q1,1/stone|bronze|1.9|f:walk;woman;skirt;R=up;r=flag;L=hip;long
Monument voor de bemanning van de Lancaster ED810|b.4,2.6/stone|iron|2|b:-.2,0,.4,.3,.3,2.2 l:-1.6,0,2.7,1.8,0,2.9,.14,.26 l:.4,-2.4,2.8,.4,2.4,2.8,.13 l:-1.5,-.8,2.9,-1.5,.8,2.9,.07 c:1,-1,2.55,.12,.3 c:1,1,2.55,.12,.3
Evarist Allewaert|q1.5,.8/stone|bronze|1.9|z:;moustache;curls
Amerika|q1.4,1.1/stone|white|2|f:sit;woman;hat=feather;R=up;r=bow;L=knee;block;skirt
Begraafplaats Fort 3|s.5,2/stone|stone|2|k:2.6,1.3,.25@0,0,.5 b:.9,0,0,.7,1.4,.35
Meditatie|b.4,1.1/stone|bronze|2|f:curl;tip=.15;L=knee;R=knee;bald
Meditatieve Ruimte|-|stone|2|b:0,-1.2,0,2.6,.2,2.3 b:0,1.2,0,2.6,.2,2.3 b:-1.2,0,0,.2,2.4,2.3 o:0,0,.5,.5#gold
Figure of color|-|red|2|b:0,0,0,.5,.9,1.2 b:0,0,1.2,.5,.7,1.1#gold b:0,0,2.3,.45,.45,.6#blue b:0,-.7,1.3,.3,.3,1#green b:0,.7,1.3,.3,.3,1#lilac
Phil Bosmans|b.3,1/stone|bronze|1.9|f:stand;coat;bald;glasses;L=hold;l=book;R=side
Bond-zonder-Naam|-|rust|2|b:0,0,0,.2,2.2,2.6 m:B,1.2,.1@.15,0,.8#cream
Bastion Slijkpoort|n1.7,1.1/brick|stone|2|b:0,.9,0,.7,.7,.9 b:0,.9,.9,.8,.8,.2
Kwart voor Twee|-|ink|2|c:0,0,0,.1,2 t:0,0,2.9,.8,.09 o:0,0,2.9,.1#gold l:0,0,2.9,0,.55,2.9,.05#gold l:0,0,2.9,0,-.35,3.15,.05#gold
Lijkwade|q1,.8/stone|white|2|k:1.6,1,.1@0,0,1 d:1,1.1,5,.16@.1,0,1.1
Kruis|q1,.8/stone|stone|2|k:2,1.1,.18@0,0,1
Spons en Naambord “Inri”|q1,.8/stone|stone|2|b:0,-.2,1.5,.08,.9,.45 l:0,.4,1,.1,.6,2.9,.03#wood o:.1,.6,3,.16#gold l:0,-.2,1,0,-.2,1.5,.05
Doornenkroon|q1,.8/stone|stone|2|t:0,0,1.35,.42,.07,.5 x:16,.5,.45,5,.02,.9@0,0,1.1
Gesel en Touwen|q1,.8/stone|stone|2|l:0,0,1,.1,0,1.9,.05 l:.1,0,1.9,.4,-.4,1.3,.02 l:.1,0,1.9,.4,0,1.2,.02 l:.1,0,1.9,.4,.4,1.3,.02 t:0,0,1.1,.35,.04,0
Ladder|q1,.8/stone|stone|2|l:-.1,-.3,1,.5,-.3,3.2,.05 l:-.1,.3,1,.5,.3,3.2,.05 l:0,-.3,1.4,0,.3,1.4,.04 l:.13,-.3,1.9,.13,.3,1.9,.04 l:.27,-.3,2.4,.27,.3,2.4,.04 l:.4,-.3,2.9,.4,.3,2.9,.04
naadloos Kleed en Dobbelstenen|q1,.8/stone|stone|2|d:.9,1.2,4,.3@-.1,0,1.1 b:.35,-.2,1,.22,.22,.22 b:.4,.15,1,.22,.22,.22,.22,.22,.5
vijf wonden|q1,.8/stone|stone|2|b:0,0,1,.16,1,1.2 o:.1,0,1.6,.15#red o:.1,-.35,2,.09#red o:.1,.35,2,.09#red o:.1,-.35,1.2,.09#red o:.1,.35,1.2,.09#red
Geselkolom en Doornenkroon|q1,.8/stone|stone|2|c:0,0,1,.2,1.5,.17 t:0,0,2.1,.3,.05,.3 b:0,0,2.5,.5,.5,.12
Zweetdoek|q1,.8/stone|stone|2|d:1,1.1,4,.1@0,0,1.1 o:.12,0,1.75,.2,.26,.15
Sefanja|q1,.8/stone|stone|1.7|f:stand;robe;beard;L=hold;l=scroll;R=up
Zacharia|q1,.8/stone|stone|1.7|f:stand;robe;beard;hat=scarf;R=hold;r=lamp;L=chest
Petrus|q1,.8/stone|stone|1.7|f:stand;robe;beard;curls;R=hold;r=key;L=hold;l=book
Paulus|q1,.8/stone|stone|1.7|f:stand;robe;beard;bald;R=rest;r=sword;L=hold;l=book
Aäron|q1,.9/stone|stone|1.8|f:stand;robe;beard;hat=mitre;L=hold;l=lamp;R=hold;r=staff
Melchisedek|q1,.9/stone|stone|1.8|f:stand;robe;beard;hat=crown;L=hold;l=glass;R=chest;cape
Onze-Lieve-Vrouw met Kind|q1,.9/stone|stone|1.8|f:stand;woman;robe;hat=crown;L=hold;l=child;R=hold;cape
Calvarie|b.6,3/stone|stone|1.6|k:3.6,1.8,.16@-.2,0,.6 f:hang;L=side;R=side;beard@0,0,1.8,0,1.2 f:stand;woman;robe;hat=hood;L=pray;R=pray@0,-1.2,.6,.5,1.4 f:stand;robe;long;L=chin;R=chest@0,1.2,.6,-.5,1.45
Standbeeld Onbevlekt hart van Maria|q1.8,1.2/stone|white|1.9|f:stand;woman;robe;hat=halo;L=side;R=chest;cape o:.35,0,4.5,.1#red
Kracht|b.4,1.4/stone|rust|2|b:-.5,0,.4,.5,1,1.9 b:.5,0,.4,.5,1,1.9 l:-.4,0,1.5,.4,0,1.5,.3 b:0,0,2.3,1.7,1.1,.5
Winterreise|-|ink|2|b:0,0,0,2.2,1.3,.4#rust l:0,-.5,.4,0,-.5,2.6,.06 l:0,.5,.4,0,.5,2.6,.06 l:0,-.5,2.6,0,.5,2.6,.06
Maria beeld|q1.2,.8/stone|white|1.6|f:stand;woman;robe;hat=scarf;L=pray;R=pray
Mariabeeld|q1.1,.8/stone|white|1.6|f:stand;woman;robe;hat=scarf;L=low;R=low;cape
Schuttersput|r.5,1.6/stone|bronze|1.8|f:kneel;hat=helmet;L=fwd;R=chest;coat l:.3,-.2,1.9,1.9,-.1,2,.05#iron
Peeter van Coudenberghe|q1.6,1.1/stone|white|2|f:stand;coat;beard;hat=cap;L=hold;R=chin;l=basket
Rough Crossings|-|wood|2|u:4,1.3,.8,0,0@0,0,.5 l:-1.3,-.5,0,-.6,-.4,1.3,.07 l:1.2,.5,0,.5,.4,1.3,.07 x:9,2.2,.6,6,.05,.3@0,0,.9#rust
Dat hart van jou|b.3,1/stone|red|2|o:0,-.45,1.9,.55,.55 o:0,.45,1.9,.55,.55 b:0,0,.5,.1,.1,1.3,.7,1.75
Herdenkingsmonument Kim en Ken|b.3,1.6/stone|bronze|1.4|f:stand;L=side;R=up@0,-.35,.3,.1,1.35 f:stand;L=up;R=side;curls@0,.4,.3,-.1,1.25 v:dove;fly@0,0,2.5,0,1#white
Round-up|-|gold|2|t:0,0,1,1.6,.08,0 t:0,0,1.6,1.3,.08,.2#red t:0,0,2.2,1,.08,-.2#blue l:0,0,0,0,0,2.4,.08#ink
Gemotiveerde Draagkracht|b.3,1.2/stone|bronze|2|f:wide;L=up;R=up;fat=1.15 b:0,0,4.5,1.1,2.2,.35#stone
Namenmonument aan de Scheldekaaien|-|rust|2|b:0,-1.6,0,.25,1,2.4 b:.3,-.5,0,.25,1,2.8 b:.3,.6,0,.25,1,2.6 b:0,1.7,0,.25,1,2.2 b:.15,-1.6,1.4,.03,.7,.05#cream b:.45,-.5,1.7,.03,.7,.05#cream b:.45,.6,1.5,.03,.7,.05#cream b:.15,1.7,1.2,.03,.7,.05#cream
De Grote Gehavenden|b.3,1.8/stone|rust|2.3|f:firm;fat=1.2;L=none;R=down@0,-.45,.3,.2,2.3 f:stoop;fat=1.2;L=down;R=none;bald@0,.6,.3,-.2,2.1
koning|b.2,.9/stone|wood|2|f:sit;robe;hat=crown;beard;R=hold;r=staff;L=knee;block
Fallen dictator|b.9,1.3/stone|bronze|2|f:fall;coat;R=up;L=side;hat=cap@.5,0,1,0,1.9
Act of Despair|-|wood|2|t:0,0,1,.45,.04,0 l:-.3,-.3,0,-.3,-.3,2,.04 l:-.3,.3,0,-.3,.3,2,.04 l:.3,-.3,0,.3,-.3,1,.04 l:.3,.3,0,.3,.3,1,.04 t:-.3,0,2,.3,.04,1.57,0,.5 t:.3,.5,1.8,.45,.04,.8 l:.3,.5,1.8,-.2,1,3,.04
Enclosure|-|rust|2|t:0,0,.5,1.5,.1,0 t:0,0,1.2,1.5,.1,0 t:0,0,1.9,1.5,.1,0 l:1.5,0,0,1.5,0,2.2,.08 l:-.7,1.3,0,-.7,1.3,2.2,.08 l:-.7,-1.3,0,-.7,-1.3,2.2,.08
6de Linie|n2.6,1.4/stone|bronze|2|f:firm;hat=helmet;coat;R=hold;r=spear@.5,0,0,0,1.7
Oorlogsmonument Wijnegem|q1.8,1.5/stone|stone|2|f:lunge;hat=helmet;coat;L=up;R=hold;r=flag
Herdenkingssteen Canadese soldaat|r1.3,1.3/stone|red|1|y:.9,.3,4,2@0,0,1.1#wood
J.F. Loos|q2.4,1.4/stone|white|2.1|z:;beard f:sit;woman;robe;block;L=up@1.2,0,.3,0,1.3
J. Schobbens|q1.5,.8/stone|bronze|1.9|z:;beard;glasses
Merho|q1.2,.7/stone|bronze|1.9|z:;beard;curls
Wannes Van De Velde|q1.3,.8/stone|bronze|1.9|z:;curls;moustache l:-.1,-.5,1.3,.1,-.9,2.3,.05,.03#wood
Amedee Verbruggen|q1.3,.8/stone|bronze|1.9|z:cap;beard
Cuperus 1842-1928|q1.9,1.2/stone|bronze|1.9|z:;moustache f:stand;L=up;R=up@.9,0,.2,0,1.1
Gedenkteken Adelbert Kennis|n2,1.3/stone|bronze|1.5|z:;beard@.2,0,1,0,1.3 l:.2,-.5,.9,.3,.5,1.1,.04
Ritmische beweging|c.7,1/stone|bronze|2|f:dance;woman;L=throw;R=side;long d:1.4,1.4,6,.3@-.4,0,1.2,.3,1
De pied à pied|b.3,1.6/stone|bronze|2|l:-.5,-.4,1.6,-.4,-.4,.5,.2,.14 b:-.1,-.4,.3,.9,.3,.25,.7 l:.4,.4,1.9,.3,.4,.5,.2,.14 b:.6,.4,.3,.9,.3,.25,.7
Monument Bevrijding WO II|b.4,2/stone|steel|2|l:0,-.6,.4,0,-1,4.4,.2,.08 l:0,.6,.4,0,1,4.4,.2,.08 v:dove;open@0,0,3,0,2.2#white
Plastische vormgeving|b.3,1.3/stone|grey|2|b:0,0,.3,.8,.8,1,1,1,.3 b:0,0,1.3,1,1,.9,.5,.5,.6 o:0,0,2.6,.5
Gedenkmonument Bruegel|n2.4,2.2/stone|bronze|1.4|z:cap;beard@.2,-.65,1.1,0,1.2 z:;beard@.2,0,1.1,0,1.2 z:;curls@.2,.65,1.1,0,1.2
Monument Willem De Meyer|n2,1.3/stone|bronze|1.5|z:;moustache@.2,0,1,0,1.3 t:.2,.45,.9,.25,.04#gold
Onlosmakelijk verbonden|b.2,1.2/stone|steel|2|t:0,-.5,1.4,.9,.13,1.57,.4 t:0,.5,1.4,.9,.13,1.57,-.6
Balthazar|b.2,.9/stone|wood|1.9|f:stand;robe;cape;hat=crown;beard;L=hold;R=hold;r=lamp
Gaspar|b.2,.9/stone|wood|1.9|f:knees;robe;cape;hat=crown;L=hold;R=chest;l=glass;long
Melchior|b.2,.9/stone|wood|1.9|f:stand;robe;cape;hat=crown;beard;curls;L=hold;l=basket;R=down
Puppetry & Puppets|-|red|2|b:0,0,0,1,2,.9 b:0,-1,0,.3,.3,3.2 b:0,1,0,.3,.3,3.2 b:0,0,3.2,.5,2.5,.4#gold f:hang;L=up;R=side@0,-.4,1.2,0,.9#blue f:hang;L=side;R=up;woman;skirt@0,.45,1.2,0,.85#gold
Play Sculpture|-|red|2|t:0,0,.9,1.3,.28,1.57,0,.95 t:0,0,.9,1.3,.27,.4,1
Jan van Hoogboom|b.3,1.2/stone|bronze|1.8|f:firm;robe;hat=helmet;R=rest;r=rest;L=hold;l=shield
Totempaal|-|wood|2|c:0,0,0,.4,4.6,.34,10 o:.25,0,1,.35,.4 o:.25,0,2,.35,.4#red o:.25,0,3,.35,.4#gold v:eagle;open@0,0,4.5,0,1.1#blue
Petit Monument|q1.9,1/stone|bronze|.9|f:stand;coat;R=point;L=chest
The Bridge without a Name|-|wood|2|b:0,0,.5,4.6,1.5,.16 l:-2.3,-.8,.5,0,-.8,1.5,.12 l:0,-.8,1.5,2.3,-.8,.5,.12 l:-2.3,.8,.5,0,.8,1.5,.12 l:0,.8,1.5,2.3,.8,.5,.12 b:-2.1,0,0,.4,1.7,.5#stone b:2.1,0,0,.4,1.7,.5#stone
Poëzie|b.3,1.2/stone|steel|2|w:1.3,1.9,.3,1,.05 b:.2,0,.9,.04,.8,.06#ink b:.2,0,1.3,.04,.7,.06#ink b:.2,0,1.7,.04,.8,.06#ink
Tennismuur|-|green|2|b:0,0,0,.3,4,2.6 b:.17,0,.9,.03,3.8,.1#white o:.5,.8,.15,.15#gold
Belgian Funhouse|-|sky|2|t:0,0,.1,1.7,.06,0#steel t:0,0,2.5,1.7,.06,0#steel l:1.7,0,0,1.7,0,2.5,.05#steel l:-.85,1.47,0,-.85,1.47,2.5,.05#steel l:-.85,-1.47,0,-.85,-1.47,2.5,.05#steel c:0,0,.1,1.2,2.4,1.2,18
Obelisk|s.9,1.8/stone|stone|2|b:0,0,.9,.9,.9,4.6,.55,.55 b:0,0,5.5,.55,.55,.6,.02,.02
Gedenkteken Ridders met Zwaarden|n1.9,1.2/white|steel|2|l:.3,-.5,.4,.3,.5,1.7,.04 l:.3,.5,.4,.3,-.5,1.7,.04
Arcade|-|rust|2|g:1.8,2.8,.18,.9@0,-2 g:1.8,2.8,.18,.9 g:1.8,2.8,.18,.9@0,2
Coin Punitif|-|white|2|b:0,-1,0,2,.16,2.6 b:-1,0,0,.16,2.1,2.6 b:-.6,-.6,0,.4,.4,.5#red
Double Progression Vert et Blanc|-|green|2|x:60,2.6,1.3,2,.03,0 x:60,2.3,1.3,3,.03,0#white b:0,0,0,2.8,2.8,.12#stone
Never Mind|-|steel|2|o:0,0,2.1,1.9,1.05,1 c:0,0,0,.35,1.3,.25,10
Diamond Shaped Room with Yellow Light|-|stone|2|b:0,0,0,3.2,3.2,1.5,3.2,3.2,.785 b:0,0,1.5,2.6,2.6,.1,2.6,2.6,.785#gold
Pirmavent III|-|rust|2.1|b:0,-.15,0,.25,.22,.9 b:0,.15,0,.25,.22,.9 b:0,0,.9,.35,.6,.5 b:0,0,1.4,.35,.75,.7 b:0,-.5,1,.25,.2,1.1 b:0,.5,1,.25,.2,1.1 b:0,0,2.1,.3,.3,.45
Vredesmonument Deurne|s.8,2/stone|patina|2|f:stand;woman;robe;L=up;l=bird;R=down
Ode aan het leven|n2.2,2/stone|bronze|1.3|f:run;L=up;R=throw;woman@.25,-.3,.4,1.2,1.1 f:stand;L=side;R=up@.25,.5,.3,.3,1
One Two Three Swing!|-|gold|2|l:-1.5,-.8,0,-1.5,0,3.2,.08 l:-1.5,.8,0,-1.5,0,3.2,.08 l:1.5,-.8,0,1.5,0,3.2,.08 l:1.5,.8,0,1.5,0,3.2,.08 l:-1.5,0,3.2,1.5,0,3.2,.09 b:0,0,.5,2,.35,.08#red l:-.9,0,.55,-.9,0,3.2,.02#ink l:0,0,.55,0,0,3.2,.02#ink l:.9,0,.55,.9,0,3.2,.02#ink
Anker|b.3,1.4/stone|iron|2|l:0,0,.5,0,0,2.9,.13 t:0,0,1.4,1,.13,-1.57,0,.5 l:0,-.6,2.6,0,.6,2.6,.08 t:0,0,3.1,.22,.06
Witte gietijzeren brug|-|white|2|b:0,0,.5,4.4,1.3,.14 t:0,-.7,-.6,2.3,.07,1.57,1.57,.5 t:0,.7,-.6,2.3,.07,1.57,1.57,.5
A for Antwerp Sign|-|red|2|m:A,3.4,.3
Beeldhouwwerk van Anthoon Van Dyck|q2.2,1.3/stone|stone|2|f:stand;long;cape;beard;L=hold;R=hip;l=palette;hat=feather
La Mano del Gigante|b.5,1.8/stone|bronze|2|b:0,0,.5,.7,1.6,1.5,.6,1.7 l:0,-.7,2,0,-.95,3.6,.2,.13 l:0,-.25,2,0,-.3,3.9,.2,.13 l:0,.2,2,0,.25,3.85,.2,.13 l:0,.65,2,0,.85,3.4,.19,.12 l:0,.8,.9,0,1.6,2,.22,.14
De hand|b.4,1.2/stone|patina|2|b:0,0,.4,.5,1.1,1,.45,1.2 l:.1,-.45,1.4,.5,-.5,2.3,.14,.1 l:.1,-.15,1.4,.5,-.15,2.5,.14,.1 l:.1,.15,1.4,.5,.15,2.45,.14,.1 l:.1,.45,1.4,.5,.5,2.2,.14,.1 l:.1,.6,.7,.5,1.1,1.3,.15,.1
Herdenkingsbank Peter Steele|-|green|2|b:0,0,.5,.6,2.2,.1 b:-.3,0,.7,.08,2.2,.7 b:0,-.9,0,.5,.1,.5#ink b:0,.9,0,.5,.1,.5#ink
Memorial of victims|n2,1.6/stone|white|2|c:.6,0,0,.5,.25,.5,12 o:.6,0,.4,.16,.25#gold
Monument voor de gesneuvelden van het 5de|s1.2,2.4/stone|patina|2|f:lunge;hat=helmet;coat;R=throw;L=fwd@0,-.5,1.2,0,2 f:kneel;hat=helmet;coat;L=fwd;R=chest@.4,.7,1.2,0,1.9 b:-.8,0,1.2,.5,2.4,2.8#stone
Graf Mev. Leopold De Wael|q1.3,1.4/stone|white|1.9|f:sit;woman;robe;hat=hood;R=chin;L=knee;block
Muur achter altaar|-|brick|2|b:0,0,0,.4,2.6,2 k:1.1,.7,.1@.25,0,.5#white
Oorlogsmonument WO I en II|q2,1.4/stone|bronze|2|f:stand;hat=helmet;coat;R=rest;L=chest;l=hat;r=rest
Oorlogsmonument Antwerpen 1914-'18 & 1940-'45|s1,3/stone|stone|2|b:-.4,0,1,.6,2.4,3.4,.5,2.2 f:firm;hat=helmet;coat;L=chest;R=down@.3,0,1,0,2#patina c:1,0,1,.4,.25,.45,12#iron o:1,0,1.5,.2,.35#gold
Monument voor de gesneuvelden van Deurne|r2.4,1.6/stone|bronze|1.4|v:eagle;open@0,0,2.3,0,1.5
Monument van de gesneuvelden|q2.2,1.2/stone|stone|1.9|f:stand;woman;robe;L=up;l=ball;R=low;hat=wreath
Monument voor de gesneuvelde zeelieden|s.9,2/stone|patina|2|f:stand;coat;hat=cap;L=head;R=hold;r=anchor
Monument gevallenen 1914-1918|n2.8,1.8/stone|bronze|1.8|f:knees;hat=helmet;coat;L=chest;R=low@.6,0,0,0,1.6
Oorlogsmonument|s.9,1.7/stone|stone|2|b:0,0,.9,1.1,1.1,2.6,.9,.9 v:eagle;open@0,0,3.5,0,1.1#bronze
'Vuurkruisen 1914 - 1918'|n2.1,1.7/stone|stone|2|k:1.3,1.3,.2@.3,0,.5 t:.3,0,1.3,.3,.04#red
Cross of Sacrifice|s.8,2.4/white|white|2|k:5.4,2.6,.3@0,0,.8 l:.22,0,2.6,.22,0,5.2,.07,.02#bronze l:.22,-.4,4.7,.22,.4,4.7,.05#bronze
Gedenkplaat vlietuigcrash Halifax|n1.2,1.4/stone|steel|2|l:-.5,0,1.5,.6,0,1.7,.08,.12 l:.1,-.9,1.6,.1,.9,1.6,.07
Stanislaw Maczek|q1.4,.9/stone|bronze|1.95|f:firm;coat;hat=beret;L=back;R=chest
Gautam Buddha|c.6,1.2/stone|gold|2|f:curl;tip=0;L=knee;R=knee;bun;robe
Jezus Christus|q1.3,1/stone|white|1.9|f:stand;robe;beard;long;L=side;R=side
Heilig Hart|q1.9,1.2/stone|white|2|f:stand;robe;beard;long;R=chest;L=side;cape o:.3,0,4.7,.1#red
Schelle aan het Heilig Hart|q1.9,1.3/stone|bronze|2|f:stand;robe;beard;long;R=up;L=chest;cape
Akerbeeld|b.3,1/stone|bronze|1.8|f:walk;tip=.12;L=low;R=low;hat=cap;l=basket;r=basket
Maak diepe voren want op de ruggen wast het koren|b.4,3/stone|bronze|1.5|a:horse;walk@1.1,0,.4,0,1.3 f:walk;hat=cap;tip=.3;L=low;R=low@-1.5,0,.4,0,1.6 l:-1,-.2,1.2,0,-.2,.5,.05#wood l:-1,.2,1.2,0,.2,.5,.05#wood
Kardinaal Cardijn|b.4,1/stone|bronze|1.95|f:stand;robe;hat=mitre;bald;L=hold;l=book;R=point
Roeland|b.4,1.1/stone|stone|2.1|f:firm;hat=helmet;cape;R=up;r=sword;L=chest;l=shield
waterstandmeter|-|white|2|b:0,0,0,.35,.6,3.2 b:.2,0,.6,.03,.4,.08#ink b:.2,0,1.2,.03,.5,.08#ink b:.2,0,1.8,.03,.4,.08#ink b:.2,0,2.4,.03,.5,.08#red
Jezuïetensteen 1735|n1.3,.9/stone|stone|2|t:.16,0,.9,.22,.03#gold
David|c1.1,.8/stone|white|2|f:stand;R=down;L=head;curls
Onze-Lieve-Vrouw Lichtmis|q1,.7/stone|white|1.5|f:stand;woman;robe;hat=halo;L=hold;l=child;R=hold;r=lamp
Onze-Lieve-Vrouw van Bijstand|q1,.7/stone|cream|1.5|f:stand;woman;robe;hat=crown;cape;L=hold;l=child;R=side
Beeld Onze-Lieve-Vrouw-Hemelvaart|q1,.7/stone|white|1.5|f:hang;woman;robe;hat=halo;L=up;R=up;long@0,0,1.2,0,1.5 o:0,0,1.15,.4,.2#sky
Sint-Bavo|b.5,1/stone|bronze|2|f:stand;coat;cape;hat=cap;L=hold;l=bird;R=rest;r=rest
Katja Nuyts|n1,.8/stone|stone|1.5|o:.2,0,.9,.12#red
13 maart|b.3,1.2/stone|rust|2|m:13,1.4,.12@0,0,.4
Verkeer|b.3,1/stone|red|2|l:0,0,0,0,0,1.1,.06#iron t:0,0,1.6,.5,.1
Mosselen|b.3,1/stone|ink|2|o:0,0,.8,.7,.3,.4
Omgeving|-|steel|2|t:0,0,1.2,1.15,.08,1.57 t:0,0,1.2,1.15,.08,1.57,1.57 t:0,0,1.2,1.15,.08,0
Kiel United|-|lilac|2|b:0,-.9,0,.12,1.5,2.2 b:.2,.8,0,.12,1.5,2.2#pink b:.1,0,2.3,.1,3,.3#gold
Het Winnaar-Tegel Project|-|gold|2|b:0,0,0,.9,.9,.6 b:0,-.9,0,.9,.9,.4#stone b:0,.9,0,.9,.9,.3#bronze c:0,0,.6,.06,.5,.3
AVL Franchine Unit|-|white|2|b:0,0,.4,3.6,2.2,2.2 b:1.82,0,1,.05,1.3,1.1#sky b:0,0,2.6,3.8,2.4,.15#red b:0,0,0,3,1.8,.4#ink
Artiesteningang|-|red|2|g:1.4,2.7,.16,.5 b:-.1,0,0,.08,1.1,2.1#ink m:A,.5,.05@.2,0,2.9#gold
Untitled|-|lilac|2|b:0,0,0,1,1.8,.7 b:.2,.2,.7,.7,1.2,.6#gold c:0,-.2,1.3,.3,1.4,.1,10#blue
Zonder titel|-|iron|2|b:0,-.5,0,.4,.4,2.8,.4,.4,0,.18 b:0,.6,0,.4,.4,2.4,.4,.4,0,-.22 b:0,0,0,2.2,.4,.4
`;
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/** A line of the list made into a recipe. */
function line(l) {
  const [name, foot, colour, size, parts] = l.split("|"); let base = 0, out = []; const f = foot.match(/^([a-z])([\d.]+)(?:,([\d.]+))?(?:\/(\w+))?$/);
  if (f) { base = f[1] === "n" ? 0 : +f[2]; out.push(f[1] === "n" ? `n:${f[3] || 1.2},${f[2]},.3,1,0#${f[4] || "stone"}` : `p:${f[1]},${f[2]},${f[3] || 1}#${f[4] || "stone"}`); }
  for (const p of parts.trim().split(/ (?=\w:)/)) { let [body, ink = colour] = p.split("#"); if (/^[favz]:/.test(body) && !body.includes("@")) body += `@0,0,${base},0,${size}`; else if (/^[ewhxsgynrqkudjipm]:/.test(body) && !body.includes("@")) body += `@0,0,${base}`; out.push(`${body}#${ink}`); }
  return [name, out.join(" ").replace(/ (?=[a-z0-9 ]*[;=])/gi, (m) => m)];
}
export const LIST = TEXT.trim().split("\n").filter(Boolean).map(line);
const BOOK = LIST.map(([n, r]) => [plain(n), r]).sort((a, b) => b[0].length - a[0].length), EXACT = new Map(BOOK);
/** The recipe that belongs to this name, if there is one. */
export const byName = (name) => { const n = plain(name || ""); if (!n) return null; if (EXACT.has(n)) return EXACT.get(n); const short = n.replace(/^(standbeeld|beeld|beeldje|monument|borstbeeld)( van| voor)? /, ""); return EXACT.get(short) || BOOK.find(([k]) => k.length > 6 && (n.startsWith(k + " ") || n.includes(k)))?.[1] || null; };

/** A statue nobody gave a name on the map: a shape of its own, drawn from its number and the few words that are known. Always the same for the same number. */
export function invent(key, t = {}) {
  let s = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1; const d = () => (s = (s * 16807 + 11) % 2147483647) / 2147483647, any = (l) => l[Math.floor(d() * l.length)], n = (a, b) => +(a + d() * (b - a)).toFixed(2), words = `${t.name || ""} ${t.subject || ""} ${t.description || ""} ${t.artwork_subject || ""} ${t["subject:type"] || ""} ${t.artwork_type || ""} ${t.memorial || ""} ${t.historic || ""}`.toLowerCase(), mat = (t.material || "").toLowerCase();
  const ink = /stone|marble|beton|concrete|granite|steen/.test(mat) ? any(["stone", "white", "cream", "grey"]) : /steel|metal|alum|inox/.test(mat) ? any(["steel", "iron", "rust"]) : /wood|hout/.test(mat) ? "wood" : /bronze|brons|copper/.test(mat) ? any(["bronze", "patina"]) : any(["bronze", "patina", "stone", "iron", "rust", "steel"]), foot = `p:${any(["q", "q", "c", "b", "b", "s", "r"])},`, h = n(0.3, 2.1), size = n(1.65, 2.3), at = (x, y, z, turn = 0, k = size) => `@${[x, y, z, turn, k].join()}`, base = (w) => `${foot}${h},${w}#${any(["stone", "stone", "white", "brick", "grey"])}`;
  const look = () => [any(["stand", "stand", "walk", "firm", "sit", "kneel", "chair", "lunge", "dance"]), `L=${any(["down", "hip", "chest", "hold", "side", "up", "back", "chin", "low"])}`, `R=${any(["down", "hip", "hold", "up", "fwd", "chest", "wave", "head", "side"])}`, d() < 0.45 && "woman", d() < 0.3 && "coat", d() < 0.2 && "robe", d() < 0.25 && any(["long", "bun", "curls", "bald"]), d() < 0.25 && "beard", d() < 0.35 && `hat=${any(["cap", "brim", "beret", "scarf", "hood", "wreath"])}`, d() < 0.45 && `r=${any(["book", "staff", "basket", "bird", "scroll", "hammer", "ball", "flag", "lute", "fish"])}`, `fat=${n(0.85, 1.25)}`].filter(Boolean).join(";");
  if (/maria|o\.?l\.?v|lieve|madonna|notre|vierge|mary/.test(words)) return `${base(0.8)} f:stand;woman;robe;L=${any(["hold", "pray", "low"])};R=${any(["chest", "side", "pray", "hold"])};hat=${any(["halo", "crown", "scarf", "hood"])}${d() < 0.5 ? ";l=child" : ""}${d() < 0.5 ? ";cape" : ""};fat=${n(0.9, 1.12)}${at(0, 0, h)}#${any(["white", "stone", "cream"])}`;
  if (/jezus|christus|heilig hart|kruis|calvar|crucifi|cross/.test(words)) return d() < 0.4 ? `${base(1)} f:stand;robe;beard;long;L=side;R=${any(["chest", "up", "side"])}${d() < 0.5 ? ";cape" : ""};fat=${n(0.9, 1.1)}${at(0, 0, h)}#${ink}` : `${base(0.9)} k:${n(2.4, 4)},${n(1.2, 2)},${n(0.13, 0.26)}@0,0,${h}#${any(["stone", "wood", "iron", "white"])}${d() < 0.5 ? ` f:hang;L=side;R=side;beard@.15,0,${(h + 0.9).toFixed(2)},0,${n(0.9, 1.2)}#bronze` : ""}`;
  if (/war|oorlog|gesneuveld|gevallen|soldaat|ww|weerstand|slachtoffer/.test(words)) return any([() => `${base(1.3)} f:${any(["firm", "lunge", "kneel"])};hat=helmet;coat;R=${any(["hold", "up", "rest"])};r=${any(["flag", "spear", "rest"])};L=${any(["chest", "down", "fwd"])}${at(0, 0, h)}#${ink}`, () => `n:${n(1.2, 3)},${n(1.6, 3)},${n(0.3, 0.6)},${any([0, 1, 2])},${any([2, 3, 4])}#${any(["stone", "grey", "white"])} t:.35,0,${n(0.7, 1.2)},${n(0.2, 0.4)},.05#red`, () => `p:s,${n(0.5, 1)},${n(1.4, 2.4)}#stone b:0,0,.5,.9,.9,${n(2.4, 4.6)},${n(0.4, 0.7)},${n(0.4, 0.7)}#${any(["stone", "white", "grey"])} o:0,0,${n(3.4, 5.2)},${n(0.2, 0.4)}#gold`, () => `${base(1.6)} v:eagle;open${at(0, 0, h, 0, n(1.1, 1.8))}#bronze`])();
  if (/buste|bust\b|borstbeeld/.test(words)) return `${foot}${n(1.1, 1.8)},${n(0.6, 1)}#${any(["stone", "white", "brick"])} z:${any(["", "", "cap", "brim", "scarf"])};${any(["beard", "moustache", "glasses", "moustache;glasses", "beard;glasses", ""])}@0,0,1.3,0,${n(1.6, 2.2)}#${ink}`;
  if (/paard|horse|ruiter/.test(words)) return `${base(1.3)} a:horse;${any(["walk", "run", "rear", "graze"])}${at(0, 0, h, 0, n(1, 1.6))}#${ink}`; if (/vogel|bird|uil|duif|haan|gans|eend/.test(words)) return `${base(0.9)} v:${any(["crow", "dove", "goose", "eagle", "stork", "duck"])}${d() < 0.5 ? ";open" : ""}${at(0, 0, h, 0, n(1.3, 2.4))}#${ink}`; if (/hond|kat|dier|animal|schaap|koe|beer|leeuw/.test(words)) return `${base(1)} a:${any(["dog", "sheep", "cow", "bear", "lion", "goat", "deer"])};${any(["walk", "sit", ""])}${at(0, 0, h, 0, n(0.9, 1.4))}#${ink}`;
  if (/stone|steen|stele|plaque|plaat|memorial/.test(words) && !/statue|sculpture|beeld/.test(words)) return any([() => `n:${n(0.8, 2.2)},${n(0.9, 2.4)},${n(0.2, 0.5)},${any([0, 1, 2])},${any([1, 2, 3, 4])}#${any(["stone", "grey", "white", "brick"])} b:0,0,0,${n(0.6, 1)},${n(1, 2.6)},.15#stone`, () => `r:${n(0.5, 1.2)},${n(0.9, 2)},${Math.floor(d() * 9e4) + 1}#${any(["stone", "grey"])} b:${n(0.35, 0.7)},0,${n(0.4, 0.8)},.08,${n(0.4, 0.7)},.4#bronze`, () => `p:s,${n(0.4, 0.8)},${n(1, 1.8)}#stone b:0,0,.4,.8,.8,${n(1.6, 3.4)},.5,.5,${n(0, 0.7)}#${any(["stone", "white"])}`])();
  if (/statue|standbeeld|figure|persoon|person|man|vrouw|kind/.test(words)) return `${base(1)} f:${look()}${at(0, 0, h)}#${ink}${d() < 0.16 ? ` f:${look()}${at(n(-0.5, 0.4), n(0.7, 1), 0, n(-0.5, 0.5), n(1.1, 1.8))}#${ink}` : ""}`;
  const two = any(["red", "gold", "blue", "teal", "white", "steel", "rust", ink]), b = n(0.15, 0.6), lift = `@0,0,${b}`; return `p:${any(["b", "c", "b"])},${b},${n(0.9, 1.7)}#stone ` + any([ // an abstract shape
    () => `s:${Math.floor(n(3, 9))},${n(0.7, 1.3)},${n(0.5, 1.3)},${n(0.25, 0.7)},${n(0.1, 0.7)},${n(0.85, 1)}${lift}#${ink}`, () => `h:${n(0.3, 0.9)},${n(1.8, 3.6)},${n(1, 3.4)},${n(0.06, 0.18)},${n(0.1, 0.9)}${lift}#${ink}`, () => `x:${Math.floor(n(7, 24))},${n(1.8, 3.8)},${n(0.3, 0.9)},${Math.floor(d() * 9e4) + 1},${n(0.04, 0.12)},${n(0.05, 0.45)}${lift}#${ink}`, () => `t:0,0,${n(1.2, 1.6)},${n(0.7, 1.1)},${n(0.08, 0.24)},${n(0.8, 1.57)},${n(0, 3)},${n(0.6, 1)}${lift}#${ink} o:${n(-0.3, 0.3)},${n(-0.3, 0.3)},${n(0.9, 2)},${n(0.15, 0.45)}${lift}#${two}`,
    () => `w:${n(1, 2.2)},${n(1.6, 3.4)},${n(0.15, 0.5)},${n(0.6, 2)},${n(0.05, 0.14)}${lift}#${ink}${d() < 0.5 ? ` w:${n(0.8, 1.8)},${n(1.2, 2.6)},${n(0.15, 0.5)},${n(0.6, 2)},.06@.4,.2,${b},${n(0.3, 1)},1#${two}` : ""}`, () => `o:0,0,${n(0.8, 1.2)},${n(0.5, 0.9)},${n(0.6, 1.1)}${lift}#${ink} o:${n(-0.2, 0.3)},${n(-0.2, 0.3)},${n(1.9, 2.6)},${n(0.3, 0.6)},${n(0.3, 0.7)}${lift}#${ink} o:${n(0.3, 0.7)},${n(-0.5, 0.5)},${n(1.2, 1.8)},${n(0.2, 0.4)}${lift}#${two}`, () => `b:0,0,0,${n(0.3, 0.9)},${n(0.3, 0.9)},${n(1.8, 3.6)},${n(0.2, 0.7)},${n(0.2, 0.7)},${n(0, 0.8)},${n(-0.16, 0.16)}${lift}#${ink} b:${n(0.2, 0.5)},${n(-0.5, 0.5)},${n(0.6, 1.8)},${n(0.5, 1)},${n(0.3, 0.9)},${n(0.2, 0.7)},.3,.3,${n(0, 1)}${lift}#${two}`, () => `g:${n(1, 1.9)},${n(1.9, 3.2)},${n(0.15, 0.4)},${n(0.2, 0.6)}${lift}#${ink} o:0,0,${n(0.4, 1.2)},${n(0.2, 0.4)}${lift}#${two}`,
    () => `l:0,0,0,${n(-0.5, 0.5)},${n(-0.6, 0.6)},${n(1.4, 2)},${n(0.14, 0.3)},${n(0.2, 0.4)}${lift}#${ink} l:0,0,${n(1.3, 1.8)},${n(-0.6, 0.6)},${n(-0.9, 0.9)},${n(2.4, 3.4)},${n(0.18, 0.34)},${n(0.03, 0.14)}${lift}#${ink} l:0,0,${n(0.9, 1.5)},${n(-0.9, 0.9)},${n(-0.9, 0.9)},${n(1.6, 2.6)},${n(0.1, 0.22)},.05${lift}#${two}`])();
}
/** A second statue with the same name becomes a brother, not a copy: another material, another size, another stand. */
export const brother = (recipe, n) => { const inks = ["stone", "bronze", "patina", "white", "iron", "rust", "cream", "steel"]; let i = 0; return recipe.replace(/#(\w+)/g, (m, c) => (i++ ? (inks.includes(c) ? `#${inks[(inks.indexOf(c) + n * 3) % inks.length]}` : m) : `#${["brick", "grey", "white", "stone"][n % 4]}`)) + ` b:0,0,0,${(1.2 + n * 0.23).toFixed(2)},${(1.6 - n * 0.06).toFixed(2)},.14#grey`; };
