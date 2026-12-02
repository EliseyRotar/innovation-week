// Concept del totem SafeZone (misure in mm) - solo per discutere le proporzioni
$fn=48;
navy=[0.043,0.122,0.227]; giallo=[1,0.77,0];
// base
color([0.55,0.42,0.3]) translate([-250,-250,0]) cube([500,500,18]);
color("black") for(x=[-220,220],y=[-220,220]) translate([x,y,-10]) cylinder(d=30,h=10);
// palo 40x40
color([0.8,0.8,0.82]) translate([-20,-20,18]) cube([40,40,1500]);
// testa
translate([0,0,1500-100]) {
  color(navy) translate([-75,-45,0]) cube([150,70,240]);
  color(giallo) translate([-77,-47,0]) difference(){cube([154,6,240]); translate([10,-1,12]) cube([134,8,216]);}
  // schermo verticale
  color([0.05,0.05,0.06]) translate([-62,-48,20]) cube([124,3,190]);
  color([0.25,0.85,0.45]) translate([-56,-49,30]) cube([112,1,170]);
  // cupolino telecamera inclinato
  translate([0,-20,240]) rotate([-15,0,0]) { color(navy) translate([-30,-30,0]) cube([60,55,40]); color("black") translate([0,-31,20]) rotate([90,0,0]) cylinder(d=14,h=3); }
}
// torretta luminosa
translate([0,0,1500+150]) {
  color([0.3,0.3,0.3]) cylinder(d=20,h=60);
  translate([0,0,60]) { color("green") cylinder(d=50,h=45); translate([0,0,47]) color("yellow") cylinder(d=50,h=45); translate([0,0,94]) color("red") cylinder(d=50,h=45); translate([0,0,141]) color([0.2,0.2,0.2]) cylinder(d=50,h=25);}
}
// adesivo a terra a 1,3 m
color(giallo) translate([-200,-1300-200,0]) cube([400,400,1]);
color(navy) for(x=[-70,70]) translate([x,-1300,1.2]) scale([1,2.2,1]) cylinder(d=60,h=1);
// persona schematica 1,75 m
color([0.7,0.75,0.8,0.6]) translate([0,-1300,0]) { for(x=[-90,90]) translate([x,0,0]) cylinder(d=110,h=850); translate([0,0,850]) scale([1,0.55,1]) cylinder(d=380,h=650); translate([0,0,1500]) sphere(d=230); }
