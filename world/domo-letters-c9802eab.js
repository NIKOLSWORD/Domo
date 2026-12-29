// The letters Domo learns. Two hide around him every day: he fetches one with his long arm, looks at it, lets it fly into his glass and says it.
// In the game they hang from balloons that rise behind him; words are laid out of them on the ground before him. What is found, the texts, the album: letters.js.
import * as T from './three-1cf3b209.js'; import { Domo } from './domo-c9802eab.js'; import { clamp, mix, ss, net, pack } from './domo-make-5bdda191.js'; import { pot, add, done, ball } from './domo-place-c9802eab.js'; import { long } from './domo-arms-c9802eab.js'; import { star } from './domo-finds-c9802eab.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, hypot, random } = Math, rest = () => new Promise(f => setTimeout(f));
const back = q => { const c = 1.9, u = clamp(q) - 1; return 1 + (c + 1) * u * u * u + c * u * u; };

// ---------- their shapes ----------
/** Outlines of Nunito Black (SIL Open Font License, see tools/letters): a capital is 1 high and stands on 0; two signs are one number. */
/** 59 letters, 2971 points. */
const GLYPHS = { of: 'ABCDEFGHIJKLMNOPQRSTUVWXYZАБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ', d: String.raw`2~==1h=K0d=y/z>c/S?c/Q@t/yB69'UI9yVv:~Wx<8XQ=_Xe?*XQ@?WxACVvB8UIKCB6Kn@qKo?_KK>_Jg=wIg=KHQ==F}=OEp>*Dy?.D.@_B?DuEAB[5zB[8|Du71@_6E?.5V>*4Q=O =XOy9fFa8XHoBcHoAUFa=_Oy
61=a4C=y3&>h28@)1{As1{T/28Uy3&W:4CX)61XA?PXAB5X.DLWNF:VLGWU*HFSGH_QKHAO>GBMNEnL*CnK6CnKrEMKBFqJYGyIYHgHEI6FzIEE?I+C0H8A=Fm?hDu>XBV=v?q=a 9eCV>eCV@*CeA#D1ARDuAdEwARFyA#Ga@*H->eH:9eH: 9eN1=~N1?BN=@:Na@jOA@yP?@jQ=@:Qz?BR?=~RJ9eRJ
@^=6=g=G;-=}8k>y6i@85)Aq3gCi2iEz22HD1|K%27M}2|P_45S$5uU#7~VZ:PWm=FXT@^XlB:XdC~XKEbX&G1WMH6VjHuUtI8TtI;SpI'RoHXQxGyQ4G-PeF1PUE-PnC&QO@zQe>}QR=EPy</O~;:Nc:gM&:UK%:gI#;:GA</F$=EE)>}DN@zD=BcDLD_E#EtE@F|E6GuDjHZD(I-C2IDB2IBA/I%@0HE?<GE>ZF#>(D>=ZBK=?
4X=a2l=y1M>h0_@)0FAs0FT/0_Uy1MW:2lX)4XXA<'XA?GX-BBWLDvVDG'TpHiRwI|P]JdN#JzK%JcH$IzEDHeC*G&A2Dv?_BC>U?G=u<'=a 8RD9;TD9=6DC>]Da?oE4@nEwAVFrB+H$BGIGBQK%B@M/AhNp@lP.?KQ&=cQV;TQi8RQi
7{=a61=y4p>h4%@)3iAs3iT/4%Uy4pW:61X)7{XADJXAEmX/FkWTGEVVGWU8GESvFkRxEmRADJR/;QR/;QN?CVN?DyN-EwMQFQLTFeK6FQItEwHvDyH>CVH-;QH-;QCsDJCsEmCaFkC*GEB,GW@jGE?JFk>LEm=sDJ=a
7y==65=U4w>D4-?c3rAO3rT/4.Uy4yW:69X)8'XADBXAEdX/FcWTG=VVGNU8G=SvFcRxEdRADBR/;~R/;~M|CNM|DpMjEoM3FHL5FZJsFHISEoHUDpG|CNGj;~Gj;~AO;g?_:|>A9e=U
?r=6<u=H:8=~7v>{5u@:47Ar2vCi1zEv1EH;14Jp1KMr27PW3PR|5:T~7LVZ:+Wm=0XT@WXlD6XPF*X*G~WFH{VlIWU|IuU$IxS~IcR|I7R(HSQ@G]PqFUPfEBQ&C2Q]@_Qs>NQa<dQ);AP*:ENe9nL{9[Jp9nHh:FG&;BEd<aDh>AD3@CC~BQD3E#DhCVAoCVGIAlGI@LGY?MH0>rI%>_J7>rKI?ML>@LLqAlM%G$M%HDLoICL8I{K9J0IuJ0A}J$@iIY?hHu>|Gq>IC|=Q
4u==31=U1s>D1)?b0nAK0nTU1)V@1sW]31XK4uXe6[XK7vW]8bV@8yTU8yNPBGNPBGTUB_V@CLW]DhXKFNXeH6XKIOW]J;V@JRTUJRAKJ;?bIO>DH6=UFN==Dh=UCL>DB_?bBGAKBGGq8yGq8yAK8b?b7x>D6_=U
=c==;z=U:_>D9s?b9YAK9YTU9sV@:_W];zXK=cXe?IXK@cW]ANV@AgTUAgAKAN?b@e>D?K=U
:>=@8i=Q7Z>86v?C6a@j6pAu7ABq80CR9<Cl:>Cs;AD%<%DB<GDx<SEt<STX<mVC=XW_>tXK@[XeBCXKC[W_DGVCDaTXDaF%DICQCbAJBK?k@e>W>M=l;d=G
5Z==3s=U2X>D1l?a1RAH1RTX1lVC2XW_3sXK5ZXe7BXK8[W_9GVC9_TX9_M,9gM,B$VoBnWYCdX3DdXUEpXbGHXJHOWgI,VdI<UQI$T?H>S7@8J4@8MGHhC&ITAgIn@HIW?3Ht>3Gi=QF6==Dr=KCl=uBs>^Av?a9gIT9_IT9_AH9G?a8]>D7D=U
7r=a6-=y4n>h4$@'3gAl3gT64#U}4mW<6*X)7oXA9UX):pW<;ZU};sT6;sDGD1DGE[D3FeCSGEBMGYA&GE?YFe>SE[=uD1=a
2b==1-=S/{>:/9?I/$A#/$U#/;VW0&Wh1:XM2vXe4>XU5DX-68W?7&V0>KI(=*I(DOV0E=W?F3X-G:XUH[XeJ4XMKCWhL*VWL@U#L@A#L+?IKE>:J7=SH_==G+=SEy>:E7?ID~A#D~KNEhKN@bC*@*B9?HA_>ZA>=ZA4<ZA>;nA_;0B9:TC*5NKN6BKN6BA#6-?I5G>:49=S
53==3T=S2C>;1]?N1FA-1FTd1]VH2CWa3OXL4zXe63XW7.X27}WK8xVGCQIWBEIWBETuB[VRCBWgDRXMF1XeGlXMH}WgIdVRIzTuIz@xIf?KI(>=H$=TF_==E>=ID;=pCD>UBH?Y7oLI8{LI8{A-8e?N7~>;6n=S
=a=6;%=H8Y=~6F>{4J@;2mAu1MCn0OF#/vHG/eK%/{M}0eP_1xS$3VU#5YVZ7~Wm:dXT=aXl@@XYBiX%D|W)FwUjHTT1IsR9JqP)KJM_K[K%KEH(J[EEIHC%GjA$Eg?FCB>5@]=L =aC~?<D5@]DpAfEsBRG:C%H}C4K%C%M(BSNjAeP2@ZQ4?:Qn=aR$<*Qn:eQ49ZP38nNm8?M*80K%8?H|8mG89[Ep:fDn<*D4
61==4I=U3/>D2A?a2*AH2*T62BU}31W<4LX)65XA?ZXABLX)DpW;FhUyH0T/H}QzI:ODH}LlH0JYFhHnDpGMBLFa?ZFG:6FG:6AH9{?a94>D7x=U :6LZ>,LZ?VLk@_M=A@N0ATODA@PZ@_QM?VQ|>,R/:6R/
Ij:lJ<9UJ>8JIw7KI56]H;6&G35cF&5[Du5tCr6OC#7P@+<8?c<b?3<~>Q=1=]=6CY?HE4?:FS>mG^>$HR<t =a=6;%=H8Y=~6F>{4J@;2mAu1MCn0OF#/vHG/eK%/{M}0eP_1xS$3VU#5YVZ7~Wm:dXT=aXl@@XYBiX%D|W)FwUjHTT1IsR9JqP)KJM_K[K%KEH(J[EEIHC%GjA$Eg?FCB>5@]=L =aC~?<D5@]DpAfEsBRG:C%H}C4K%C%M(BSNjAeP2@ZQ4?:Qn=aR$<*Qn:eQ49ZP38nNm8?M*80K%8?H|8mG89[Ep:fDn<*D4
61==4I=U3/>D2A?a2*AH2*T62BU}31W<4LX)65XA?ZXABLX*DpW?FhV'H0TAH}R9I:OlH}MBH.K;FhIVDrH?BNGS?ZG<?tG~B&G~CYGmD~G7F1F9G,DuHJBQH{A9I+@&Ho>zH0>)G&=NEN==Cx=MBb=~A^>u@h@5=PF0=.F[<[F{;LG5:6G5:6AH9{?a94>D7x=U :6Lt>,Lt?VM&@_MQA@NAATORA@Pb@_QO?VQ|>,R/:6R/
=;=6:6=I7+=~4I>m3F?G2e@72EA32AB62WC63(D,3jDm4bE:5jEC6~E'8JDU:-D3;mCx=;Cp?-C{@:D@@rDrA(EL@wF$@PFL?fFp>NG19zH07dHm5uIe4OJs3QL<2wMx2eOo2yQj3VSQ4XU&5|VA7aWD9bX0;{X[>NXl@?XcB;XHD.WzEdW?FXVeG5UwGST~GYT%GGS+F|R;F?QZEKQ5DCQ-C(QHB$Qf@lQ{>DR2=:R-<@Qx;YQ];*Q9:jPk:_P8:lOj;4OB;|N}=8N_AjMaC~M$EmL.G5J}H5IYHmG~I#F0HlD5H2BLG1@xEm?]D->YB-=p?o=D
=c==;z=U:_>D9s?a9YAH9YQi4LQi3%Q|1}RY1BS]1.U'1BVK1}WN3%X.4LXAFtXAH?X.ICWNI~VKJ6U'I~S]ICRYH?Q|FtQiAgQiAgAHAN?a@e>D?K=U
=h=6:x=G8K=|6@>w4U@731Aw22C~1VFK1EI<1ETX1]VC2JW_3fXK5LXe74XK8MW_99VC9QTX9QI.9]GW9~F>:YE=;KDV<OD/=hC~?#D/@'DV@tE=AOF>ArGWA}I.A}TXB8VCC%W_D<XKE~XeGcXKHyW_IdVCI{TXI{I<InFgIBDOHWBTGQ@wF0?VDN>SBR=m@<=C
=b==<5=M;$=~:)>u9>@50RS;0'Tj0)V*0QW31>X$2EXS3dXe5=XQ6KWx7>Vy8$UV?$EB<[EBC_UZDEV|E8WyFBXRGrXeI-XSJ.X$JsW3K<V*K=TjJnS;B&@5A;>u@B=~?3=M
5:==3l=N2]>'1f?%1%@J)zSw)_U3)gV?*4W?+#X+,.XU-WXe/(XR01Wy0|Vz1XUS6TFR4_FR:,UV:kV};ZW{<_XR={Xe?;XR@>W{A-V|AhUSFgFRE0FRJ9USJsVzKaWyLhXRN4XeOKXUPKX+Q4W?Q[V?QbU3QCSwJ9@FIW?$Hd>'GT=NF(==DW=NCI>'BS?%Ar@J=8M:>7M:9L@F8i?$7u>'6h=N
5_==48=P3+>.2<?)1w@82(AT2kBu:LLz:LI52yS-26TL2)Uj2JVy38Wt4FXP5nXe7%XU8*X+9(W<:$V,>|O,<?O,ABV,B@W>C=X-DAXUETXeF~XPH/WtHyVyI?UjI2TLHIS-@rI5@rLzHSBuI=ATII@8I'?)H9>.G,=PE_==DL=KCH=uBJ>dAL?v<FFy>xFy9r?v8t>d7w=u6s=K
=]==;u=U:Y>D9n?c9TAO9TK9;2Fr2gS727TB2/UV2LVj34Wl4BXN5wXe7,XU82X-90W>:*V,>POA<zOAAHV0BAWAC>X.DDXVEVXeG*XPH5WrHwVvI5UfI'TJHHS1@'FrAbK9AbAOAI?_@a>A?G=U
6U=a50=p4#>B32?/2_@02OA@2_B[35C}4/E?@FSw@FQb5wQb4KQu3CRR2cSV2MU#2cVJ3CWN4KX.5wXAD3XAEXX2FfW_GVVsH)UrH8TbH)SEGSR%FXPc:AB+:AD@EID@FuD-G}CNH^BJHsA#H^?VG}>RFu=tEI=a
2~==1h=K0d=y/z>c/S?c/Q@t/yB69'UI9yVv:~Wx<8XQ=_Xe?*XQ@?WxACVvB8UIKCB6Kn@qKo?_KK>_Jg=wIg=KHQ==F}=OEp>*Dy?.D.@_B?DuEAB[5zB[8|Du71@_6E?.5V>*4Q=O =XOy9fFa8XHoBcHoAUFa=_Oy
61=a4C=y3&>h28@)1{As1{T/28Uy3&W:4CX)61XACnXAE3X/F1WTFiVVF{U8FiSvF1RxE3RACnR/9eR/9eNF?qNFBVN0DuMIFmL6H8JUI+HPIEF%I+CUH8APFm?qDu>]BV=w?q=a 9eCf>eCf@*CrA#D=ARE#AdF%ARG'A#Gj@*H4>eHA9eHA
61=a4C=y3&>h28@)1{As1{T/28Uy3&W:4CX)61XA?PXAB5X.DLWNF:VLGWU*HFSGH_QKHAO>GBMNEnL*CnK6CnKrEMKBFqJYGyIYHgHEI6FzIEE?I+C0H8A=Fm?hDu>XBV=v?q=a 9eCV>eCV@*CeA#D1ARDuAdEwARFyA#Ga@*H->eH:9eH: 9eN1=~N1?BN=@:Na@jOA@yP?@jQ=@:Qz?BR?=~RJ9eRJ
7o==6*=U4m>D4#?a3gAH3gT/4$Uy4nW:6/X)7yXAD;XAEdX.FhWNGEVKGYU'GES]FhRYEdQ|D;Qi;sQi;sAH;Z?a:q>D9W=U
1x6N0I6e/?7F.]8P.G:&.G@C.[Aw/=C%0GCc1{Cw4'Cw/~Bk19D(2;Em3(G~3[J]3|Mc4*Q44*T/4BUy51W:6NX)8<XADzXAFhX)H)W:HtUyI0T/I0A#F8CwIECwJvCbL%C#LdAuLy@CLy:&Le8NL(7DJ|6dIK6NGz6eFq7FF18PEy:&Ey=a5G=a5G:&548N4S7D3K6d 90CwA$CwA$R/;SR/;SP<;ELC:xI#:3F3
7{=a61=y4p>h4%@)3iAs3iT/4%Uy4pW:61X)7{XADJXAEmX/FkWTGEVVGWU8GESvFkRxEmRADJR/;QR/;QN?CVN?DyN-EwMQFQLTFeK6FQItEwHvDyH>CVH-;QH-;QCsDJCsEmCaFkC*GEB,GW@jGE?JFk>LEm=sDJ=a
7{=a61=y4p>h4%@)3iAs3iT/4%Uy4pW:61X)7{XADJXAEmX/FkWTGEVVGWU8GESvFkRxEmRADJR/;QR/;QN?CVN?DyN-EwMQFQLTFeK6FQItEwHvDyH>CVH-;QH-;QCsDJCsEmCaFkC*GEB,GW@jGE?JFk>LEm=sDJ=a BGZ7@{ZK?t[-?6]4>~^]?6a,?tb2@{bnBGc&CrbnDyb2EWa,Em^]EW]4Dy[-CrZK :7Z78kZK7e[-7']46o^]7'a,7eb28kbn:7c&;cbn<ib2=Ha,=]^]=H]4<i[-;cZK
=c==<$=U:l>D:'?a9lAH9lGM8_GM7:G@63Fw5AF34^E'2>?o1S>X0P=k/@=C.,=?,x=X+u>3+,?'*^@2*[AQ+1C*-BGW.nJ%0PKk2TL|5)Mh1jK[-8Ru,XT;,NUS,lV_-IWW.>X;/DXb0RXi1bXM2hWj3[V]8{M@7yN'9lN'9lTX:'VC:nW_<'XK=cXe?BXK@UW_A>VCATTXATN'CGN'BEM@GeV]HXWjI_XMJnXiKzXbM#X;MuWWNTV_NrUSNhT;N,RuIVK[F;MhH$M<IQL[JnKjK~JbM&I>M~GWP3C*PeAQPc@2P8?'OK>3NH=XM8=?L$=CJp=kIm>XI&?oFcE'F#F3E1FwD*G@BbGMATGMATAHA>?a@U>D?B=U
=+=6:t=>8p=V6z>%54>_4*?<3B@-2{A'2rB$3'Bz3PCk44DJ5+Dr62Dz7ED[8zD3:]Cw<>Cp=^Cu>gD*?VDG@1Dt@OEO@ZF:@JG(?wG]>~G~=[H-:,H-8dH>7bHv7(It6qK67(LT7bMQ8dN-:,N?<vN?>;NH?2Nf?bO=?rP.?QQ2?)QX>JQv=UR,<HR2::R#8,QK6qQ15iQ94pQ_4.R@3^S13IT*3OU&3rU{4UVi5YWB7GW}9?XJ;AXd=MXl?_XbAWXCC8WoE8VbF^U4GNSIGiQKGJO>FLMNDwL*BwK6BwKrDVKBEzJYG&IYGpHEH?FzHNE?H2C.G9A2F<@&E%?)CN>;A^=c?Q=A
4z==3O=U2C>A1]?Y1FA>1FTu1]VR2CWg3TXM53Xe6nXM7~Wg8eVR8{Tu8{IW7oIWBHVGCDWKD;X2E>XWF_XeGYXYHHX:I)WeITV~IqV-IzU*IzA-Id?NH}>;Gl=SF1==DR=SCB>;B[?NBEA-BELICQLI8x?Y7}>U7.=p63=I
4z==3O=U2C>A1]?Y1FA>1FTu1]VR2CWg3TXM53Xe6nXM7~Wg8eVR8{Tu8{IW7oIWBHVGCDWKD;X2E>XWF_XeGYXYHHX:I)WeITV~IqV-IzU*IzA-Id?NH}>;Gl=SF1==DR=SCB>;B[?NBEA-BELICQLI8x?Y7}>U7.=p63=I =cZH;aZT9{Zz8T[Y6y]y5u_S5_aN5rb:6Fbq70c77zcB8Yc.96bZ9sar:Wa2;J_c<L_G=c_?>w_G?{_c@na2AQarB2bZBkc.CJcBD8c7D}bqEPb:EcaNEN_SDL]yBq[YAIZz?dZT
5f==3~=U2d>D1v?a1^AH1^TX1vVC2dW_3~XK5fXe7LXK8gW_9QVC9kTX9kN'<EN';DM@@dV]AWWjB^XMClXiDyXbE~X;FtWWGRV_GqUSGgT;G+RuBTK[?:MhAkL|CnKkEPJ%F}GWI2C*IcAQIb@2I7?'HJ>3GG=XF7=?D~=CCn=kBl>XB%?o?bE'>~F3>0Fw=(G@;aGM9kGM9kAH9R?a8i>D7O=U
Fp==E+=UCm>DC$?bBhAKBhQi=:Qi=:My=0KF<nH}<9Fe;MDZ:NBb9=@y7w?G6A>*5%=I3_=B2A=p14>t0N@60LAW1%Bu2)D(3&E(3qF64OGS5#I#5[L>5nP'5nT/6*Uy6uW:86X):$XAFbXAHNX)ImW:JZUyJtT/JtAKJ[?bIp>DHV=U
2b==1-=S/{>:/9?I/$A#/$U#/;VW0&Wh1:XM2vXe4>XU5DX-68W?7&V0>KI(=*I(DOV0E=W?F3X-G:XUH[XeJ4XMKCWhL*VWL@U#L@A#L+?IKE>:J7=SH_==G+=SEy>:E7?ID~A#D~KNEhKN@bC*@*B9?HA_>ZA>=ZA4<ZA>;nA_;0B9:TC*5NKN6BKN6BA#6-?I5G>:49=S
4u==31=U1s>D1)?b0nAK0nTU1)V@1sW]31XK4uXe6[XK7vW]8bV@8yTU8yNPBGNPBGTUB_V@CLW]DhXKFNXeH6XKIOW]J;V@JRTUJRAKJ;?bIO>DH6=UFN==Dh=UCL>DB_?bBGAKBGGq8yGq8yAK8b?b7x>D6_=U
=a=6;%=H8Y=~6F>{4J@;2mAu1MCn0OF#/vHG/eK%/{M}0eP_1xS$3VU#5YVZ7~Wm:dXT=aXl@@XYBiX%D|W)FwUjHTT1IsR9JqP)KJM_K[K%KEH(J[EEIHC%GjA$Eg?FCB>5@]=L =aC~?<D5@]DpAfEsBRG:C%H}C4K%C%M(BSNjAeP2@ZQ4?:Qn=aR$<*Qn:eQ49ZP38nNm8?M*80K%8?H|8mG89[Ep:fDn<*D4
5'==3>=U2$>D17?b0{AK0{T/17Uy2&W:3CX)51XAF3XAG}X)I>W:J-UyJET/JEAKJ-?bIA>DH)=UFA==DX=UC>>DBQ?bB9AKB9Qi9+Qi9+AK8p?b8)>D6m=U
61==4I=U3/>D2A?a2*AH2*T62BU}31W<4LX)65XA?ZXABLX)DpW;FhUyH0T/H}QzI:ODH}LlH0JYFhHnDpGMBLFa?ZFG:6FG:6AH9{?a94>D7x=U :6LZ>,LZ?VLk@_M=A@N0ATODA@PZ@_QM?VQ|>,R/:6R/
@^=6=g=G;-=}8k>y6i@85)Aq3gCi2iEz22HD1|K%27M}2|P_45S$5uU#7~VZ:PWm=FXT@^XlB:XdC~XKEbX&G1WMH6VjHuUtI8TtI;SpI'RoHXQxGyQ4G-PeF1PUE-PnC&QO@zQe>}QR=EPy</O~;:Nc:gM&:UK%:gI#;:GA</F$=EE)>}DN@zD=BcDLD_E#EtE@F|E6GuDjHZD(I-C2IDB2IBA/I%@0HE?<GE>ZF#>(D>=ZBK=?
=c==;z=U:_>D9s?a9YAH9YQi4LQi3%Q|1}RY1BS]1.U'1BVK1}WN3%X.4LXAFtXAH?X.ICWNI~VKJ6U'I~S]ICRYH?Q|FtQiAgQiAgAHAN?a@e>D?K=U
;g==:H=M9@=~8T>o8/?x81A78aBd:oG$:oDu2$SS1LTo1GV'1lW.2WW}3eXR50Xe6SXR7SWy8AW#91Uf>iL'=JL'B8UcC]WhDgXMF<XeGYXTHdX&IPW7IyV0IwToIBS>?n@??4?:>G>:===S
=c<1;z<I:_=89s>S9Y@<9YAb;O?a:J?a7n?n5K@93@@{1NA{/zC9.eDn-mFa-:Hm-*K6-?Mv-~P8/,R70[Sr2RU.4nV%7LVV:JVh;OVh9YTh9YUw9sWb:_X};zYj=cZ&?IYj@cX}ANWbAgUwAgTh?qVh@vVhCVVYE{V3H+ULIxTLKKS3LaQ[MTOkN*M]N:K6N%HQM@F3L5D5J_BVHhA=FL@FCq?r@v?a?q?aAgAbAg@<AN>S@e=8?K<I 9bDJ9bQ};4Pq9oPq8-PT7AP06_OW6*Nn5^Mp5EL^5=K65LIB5{Gv6eFq7_F.8eEe9oEV;4EV AdDJ@0EVAQEVC2EtCyF;D[FqE7GYEaHWE{IkF'K6EuM*EINRDcOWCiP>BbPeAQPq@0PqAdQ}
5_==48=P3+>.2<?)1w@82(AT2kBu:LLz:LI52yS-26TL2)Uj2JVy38Wt4FXP5nXe7%XU8*X+9(W<:$V,>|O,<?O,ABV,B@W>C=X-DAXUETXeF~XPH/WtHyVyI?UjI2TLHIS-@rI5@rLzHSBuI=ATII@8I'?)H9>.G,=PE_==DL=KCH=uBJ>dAL?v<FFy>xFy9r?v8t>d7w=u6s=K
Hl6NG=6eF37FEP8PE;:&E;=a3;=a1M=y00>h/A@)/)As/)T3/AUz0.W:1HX)31XA4uX)61W:6yUz75T375D9@CD9@CT3@[UzAHW:BdX)DJXAF3X)GKW:H7UzHOT3HO@WDnD9HeD9J9D%KCCBL'B7L;@cL;:&L'8NKG7DJ?6d
E]==Cu=UBY>DAn?bATAKATFK@dF7?YF%=1Ep:rE}8lFG6{G,5EH,4)IE3%J|2;Lq1nO&1_QR1_TU1xV@2eW]4#XK5hXe7NXK8hW]9SV@9lTU9lQi9wP):=Nh:vMk;jM/<tLg>6LZ?vLhATM/ATTUAnV@BYW]CuXKE]XeGDXKH]W]IHV@IbTUIbAKII?bH_>DGF=U
/5=a-G=y,*>h+;@)+#As+#TU+:V@,'W]->XK/$Xe0eXK1{W]2fV@2}TU2}D99bD99bTU9yV@:eW];}XK=cXe?FXK@]W]AGV@A_TUA_D9HCD9HCTUHZV@IFW]J_XKLDXeN)XKO?W]P*V@PATUPAAsP)@)O:>hMy=yL/=a
Nh6NM96eL/7FKL8PK7:&K7=a-?=a+Q=y*4>h)E@))-As)-TU)DV@*0W]+HXK-.Xe.oXK0)W]0pV@1+TU1+D97lD97lTU8'V@8oW]:+XK;lXe=PXK>hW]?QV@?jTU?jD9FLD9FLTUFfV@GPW]HjXKJMXeL3XKMIW]N4V@NKTUNK@WJkD9NaD9P5D%Q@CBR#B7R7@cR7:&R#8PQA7FP96e
9z=a80=y6o>h6$@)5hAs5hQi1WQi00Q|/)RY.GS].3U'.GVK/)WN00X.1WXA9bXA;NX)<mW:=YUy=tT/=tNFC[NFFDN0HeMGJYL5L#JVLsHPM1F%LsCUL$APJX?qHa>]FB=wC[=a =tCfBOCfCrCrDkD=E>E#ENF%E>G'DkGjCrH4BOHA=tHA
1A=a/S=y.6>h-H@)-/As-/TU-GV@.5W]/NXK17Xe2{XK48W]5$V@5;TU5;NF9uNF<]N0>|MG@sL5B;JVC.HPCHF%C/CUB<AP@q?q>x>]<Z=w9u=a 5;Cf8hCf:-Cr;&D=;VE#;gF%;VG';&Gj:-H48hHA5;HA J0==HH=UG.>DFA?bF)AKF)TUFAV@G.W]HHXKJ0XeKuXKM1W]MyV@N5TUN5AKMz?bM3>DKw=U
61=a4C=y3&>h28@)1{As1{TU27V@3%W]4>XK6'Xe7kXK9(W]9pV@:+TU:+NF?qNFBXN0DyMGFoL5H7JVI+HPIEF%I+CUH8APFm?qDu>]BV=w?q=a :+Cf>eCf@*CrA#D=ARE#AdF%ARG'A#Gj@*H4>eHA:+HA
:l=67M=U49>S30?52H@)2%A(1zB+21C,2^D#3EDf4@E35LE=6hE#8bDN:OD=<5DJ=cDt>yEY?vFZ@WGw@{IQC*H0:*H08dH<7aHc7&IN6oJi7&L07_M?8bN+:*NBC4NBA&Ku@_Ml?{O<>|PD=dQ.<5QV:OQe8TQQ6]Pt5@PP44PU3:P~2TQe2*R]1sSa1yTf2>Uh2~V[4%W<5]Wu7FXD94Xb:}Xl=tXY@OX%BlW)DkUjFJT1GhR9HdP(I<M]IMJ}I7H%HMEBG8B~EUA#CK?F@y>5>'=L
C4=6?u=T<z>R:J@,8FB76tDp5{Gq2_Gq2_AK2G?b1]>D0D=U.Z==,t=U+X>D*l?b*RAK*RTU*lV@+XW],tXK.ZXe0BXK1[W]2GV@2_TU2_NP5~NP6zQJ8MSz:PU~=#WR?xXMC4XlEmXYH3X%JAW)L8UjMoT1O,R9P'P)P[M_PnK%PUH(OoEEN]C%M'A$K)?FHh>5F-=L C7C~DgD5E~DpG#EsGhG:H6H}HDK%H7M(GjNjG$P2E~Q4DfQnC7R$AfQn@KQ4?JP3>cNm>8M*>*K%>8H|>cG8?KEp@MDnAgD4
E6==CN=UB4>DAF?bA.AKA.G5@:G5?MG+>fFh>6F0:_?a9j>J8b=a7N=@6;=D50=g44>G3N?@3,@K3.Ag3aC14ZDu5QF16eG08.Gk9bG~;LG~;fG<8tGS6PH=4XIV34K;2CMB2*Ol2CR936TB4YV&6PW=8tX*;fXAE)XAFsX)H3W:H~UyI:T/I:AKI#?bH7>DFz=U =8LtA.LtA.R/=8R/;lQ|:dQO:$Pb9lOR:$NA:dMQ;lM&`.split('\n') };
const CODE = {}; { let n = 0; for (let c = 35; c < 127; c++) if (c !== 92 && c !== 96) CODE[String.fromCharCode(c)] = n++; }
const outline = ch => GLYPHS.d[GLYPHS.of.indexOf(ch)].split(' ').map(s => { const L = []; for (let i = 0; i < s.length; i += 4) L.push([(CODE[s[i]] * 90 + CODE[s[i + 1]]) / 2400 - 1, (CODE[s[i + 2]] * 90 + CODE[s[i + 3]]) / 2400 - 1]); return L; });
/** How far a point lies from the edge of the letter; inside it is less than nothing. */
function flat(O) {
  const E = []; for (const c of O) for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], u = b[0] - a[0], v = b[1] - a[1]; E.push(a[0], a[1], u, v, 1 / (u * u + v * v || 1)); }
  return (x, y) => { let d = 1e9, w = 0; for (let i = 0; i < E.length; i += 5) { const px = x - E[i], py = y - E[i + 1], u = E[i + 2], v = E[i + 3], t = min(1, max(0, (px * u + py * v) * E[i + 4])), qx = px - u * t, qy = py - v * t, q = qx * qx + qy * qy; if (q < d) d = q; const up = E[i + 1] <= y, down = E[i + 1] + v > y; if (up === down) { const s = u * py - v * px; if (up ? s > 0 : s < 0) w += up ? 1 : -1; } } return w ? -Math.sqrt(d) : Math.sqrt(d); };
}
/** The letter as a soft cushion of clay, around its own middle. */
async function solid(ch, h = .036, D = .13, R = .1) {
  const O = outline(ch), f2 = flat(O), P = O.flat(), xs = P.map(q => q[0]), ys = P.map(q => q[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys); let kx, ky, kd = 0;
  const f = (x, y, z) => { if (x !== kx || y !== ky) { kx = x; ky = y; kd = f2(x, y); } const a = kd + R, b = abs(z) - D + R; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - R; };
  const it = net(f, [x0 - .06, y0 - .06, -D - .06], [x1 + .06, y1 + .06, D + .06], h); let r = it.next(), t = performance.now(); while (!r.done) { if (performance.now() - t > 5) { await rest(); t = performance.now(); } r = it.next(); }
  const p = pack(r.value, () => [255, 255, 255]), g = new T.BufferGeometry(), put = (n, a, k, u) => g.setAttribute(n, new T.BufferAttribute(a, k, u)); put('position', p.pos, 3); put('normal', p.nor, 3, true); put('aAO', p.ao, 2, true); g.setIndex(new T.BufferAttribute(p.idx, 1)); g.translate(-(x0 + x1) / 2, -(y0 + y1) / 2, 0); return { g, w: x1 - x0, h: y1 - y0, mid: (y0 + y1) / 2 };
}
/** Colours like his toys; every letter keeps its own. */
export const HUES = ['#EE7C2B', '#D64B45', '#F0AE2C', '#25A093', '#4687D3', '#E9808A'];
export const hueOf = ch => { const i = GLYPHS.of.indexOf(ch); return (i * 5 + (i / 6 | 0)) % 6; };

// ---------- where they hide ----------
/** Place, size, how it stands; how close others may come. The places have names, so that he can speak about them. */
export const SPOTS = {
  post: { pole: 1, at: [.05, .92, .2], low: .62, tree: [.13, 1.03, .4], size: .42, turn: [0, .14, -.14] }, // clings to the lamp post, above the ferns; in the snow below the signpost; on the Christmas tree it hangs in front of the boughs
  front: { at: [.68, 0, .86], size: .44, turn: [-.12, -.26, .24], far: .24, sink: .06 },
  behind: { at: [-1.14, 0, -.6], size: .5, turn: [0, .1, .12], far: .02 },
  roof: { on: 'head', at: [-.5, .72, .06], size: .36, turn: [0, .12, .3], far: 0 },
  sky: { at: [-1.62, 1.6, -.7], size: .4, turn: [0, 0, 0], far: 0, fly: 1 }
};

export class Abc {
  constructor(d) {
    this.d = d; this.t = 0; this.hid = []; this.all = []; this.made = {}; this.kites = []; this.row = []; this.game = null; this.nope = this.yes = -9; this.word = '';
    const m = this.glint = new T.Sprite(new T.SpriteMaterial({ map: star(), transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 8; m.visible = false; d.scene.add(m);
  }
  get ground() { return this.d.kind === 'snow' ? .06 : 0; }
  get busy() { return !!(this.game || this.word || this.hid.some(h => h.vis > 0 && h.vis < 1) || !this.d.calm && this.hid.some(h => h.vis >= 1 && this.t > h.next - .1)); }

  // ---------- one letter ----------
  shape(ch) { return this.made[ch] || (this.made[ch] = solid(ch)); }
  /** A letter to use; give it back with `free`. */
  get(ch) {
    let L = this.all.find(q => q.ch === ch && !q.used); if (L) { L.used = 1; return L; } const d = this.d, g = new T.Group(); g.visible = false; d.scene.add(g); L = { ch, g, w: .8, h: 1, used: 1, ok: false }; this.all.push(L);
    L.shade = d.mesh(new T.PlaneGeometry(2.7, 1.5, 6, 4), d.shade.material, d.scene, [0, .012, 0]); L.shade.rotation.x = -PI / 2; L.shade.renderOrder = 2; L.shade.visible = false;
    L.ready = this.shape(ch).then(q => { d.mesh(q.g, d.clay(HUES[hueOf(ch)], { lit: 1, bump: .3 }), g); L.w = q.w; L.h = q.h; L.lit = d.rays.heed(g, 'abc', .3); L.ok = true; d.dirty = true; return L; }); return L;
  }
  free(L) { if (!L) return; L.used = 0; L.g.visible = L.shade.visible = false; L.g.rotation.set(0, 0, 0); if (L.g.parent !== this.d.scene) this.d.scene.add(L.g); }
  /** The soft shadow under it. */
  under(L, x, z, k, h = 0) { const s = L.shade; s.visible = k > .03 && h < 1.2; const q = max(0, 1 - h * .8); s.position.set(x + .02, this.ground + .012, z); s.scale.set(.2 * k * q * (.5 + L.w), .15 * k * q, 1); }
  burst(at, n = 12) { this.d.bag?.burst(at, n); }

  // ---------- around him ----------
  /** What hides where: [[letter, place], …]. */
  hide(list) {
    for (const h of [...this.hid]) if (!list.some(([c, s]) => h.ch === c && h.where === s)) { this.hid.splice(this.hid.indexOf(h), 1); this.free(h.L); if (h.kite) h.kite.g.visible = false; }
    for (const [ch, where] of list) if (!this.hid.some(h => h.ch === ch && h.where === where) && SPOTS[where]) { const is = SPOTS[where]; this.hid.push({ ch, where, is, L: this.get(ch), vis: 0, next: this.t + 1.6 + random() * 3, p: V(...is.at), w: random() * 9 }); } this.d.dirty = true;
  }
  /** May it be seen right now? It ducks away when somebody needs its place. */
  room(h) {
    const d = this.d, q = h.is, a = d.act?.name; if (/peek|cup|ball|cook|seek|cake/.test(d.framed) || a === 'wx' || a === 'change' || a === 'which' || a === 'hug' || a === 'kitchen' || a === 'cake' || d.solo || this.game || this.word || q.pole && !d.post) return false;
    if (q.on) return !d.wear.suit && !d.wear.party && !d.slip && !(d.over > .05) && a !== 'lift' && a !== 'tumble' && d.mood !== 'sleep'; if (q.fly) return !(d.gust > .3) && !d.house?.g?.is?.air; const near = (x, z, r) => hypot(x - h.p.x, z - h.p.z) < r + q.far; if (!q.far) return true;
    if (a !== 'learn' && near(d.s.px || 0, d.s.pz || 0, .66 + .8 * (d.cut.wide || 0)) || d.astray && near(d.at.x, d.at.z, .7)) return false; const C = d.sky?.cat, G = d.house?.g; if (C?.g.visible && near(C.at.x, C.at.z, .24) || G?.g?.visible && near(G.at.x, G.at.z, .2)) return false; const S = d.sky?.mind; return !(S?.toy && h.where === 'front') && !(d.fridge?.mode && d.fridge.mode !== 'gone' && d.fridge.mode !== 'stand' && h.where === 'behind');
  }
  /** The one under the finger, if any, and how near it is. Also while he is still learning another. */
  hit(px, py) { let best = null, q0 = 1; const d = this.d; for (const h of this.hid) if (h.vis > .3 && h.L.ok && !h.held) { const q = this.spot(h), l = hypot(q.x - px, q.y - py) / q.r; if (l < q0) { q0 = l; best = h; } } return best && { h: best, q: q0 }; }
  /** Where it is in the picture, and how far around it a finger still means it. */
  spot(h) { const q = this.d.playbox.page(h.L.g.getWorldPosition(V())); return { x: q.x, y: q.y, r: max(30, q.k * h.is.size * .66) }; }
  /** "I am here": the letter twinkles and hops. */
  stir(h) { h.next = this.t; }

  // ---------- balloons ----------
  balloon(i) {
    const d = this.d, B = pot(), g = new T.Group(), H = ball(1, 30, 24), P = H.attributes.position; for (let k = 0; k < P.count; k++) { const y = P.getY(k), q = y < 0 ? 1 - .2 * y * y : 1; P.setXYZ(k, P.getX(k) * .3 * q, y * (y < 0 ? .39 : .33), P.getZ(k) * .3 * q); } H.computeVertexNormals(); add(B, H, HUES[i % 6]); add(B, new T.ConeGeometry(.045, .05, 14), HUES[i % 6], [0, -.405, 0]); add(B, new T.CylinderGeometry(.006, .006, .16, 6), '#F4E6D2', [0, -.5, 0]); done(B, d, g, { gloss: 1 }); g.visible = false; d.scene.add(g); return g;
  }
  /** One balloon with a letter goes up behind him. */
  rise(ch, x, z = this.d.garden?.kind && abs(x + 1.42) < .42 ? -.52 : -.8) { let k = this.kites.find(q => !q.on); if (!k) { if (this.kites.length > 7) return null; k = { g: this.balloon(this.kites.length) }; this.kites.push(k); } Object.assign(k, { on: 1, L: this.get(ch), ch, x, z, y: -.55, v: .5 + random() * .12, w: random() * 9, shy: -9, t: 0 }); return k; }
  drop(k) { k.on = 0; k.g.visible = false; if (k.L) this.free(k.L); k.L = null; }
  /** want: the letter he looks for; pool: others that may fly by; need: how many he must catch. */
  start(o) { this.finish(); this.clear(); this.game = { ...o, got: 0, next: this.t + .5, since: 0, miss: 0 }; this.d.stop(); }
  finish() { this.game = null; for (const k of this.kites) if (k.on === 1) { if (this.d.calm) this.drop(k); else k.v = max(k.v, 2.6); } /* the others fly off */ if (this.d.act?.name === 'snatch') this.d.stop(); }
  /** A finger on the picture while the balloons fly. */
  tap(px, py) {
    if (!this.game) return false; const d = this.d; let best = null, q0 = 1; for (const k of this.kites) if (k.on === 1 && !k.off && k.t > .3) { const a = d.playbox.page(V(k.x, k.y + .3, k.z)), l = hypot((a.x - px) / max(30, a.k * .42), (a.y - py) / max(44, a.k * .78)); if (l < q0) { q0 = l; best = k; } }
    if (!best) return false; const G = this.game; if (best.ch !== G.want) { best.shy = this.t; this.nope = this.t; G.miss++; d.onLetter?.('wrong', best.ch, best.x); return true; }
    best.off = 1; best.g.visible = false; const at = V(best.x, best.y + .62, best.z); this.burst(at, 9); d.onLetter?.('pop', best.ch, best.x); best.from = V(best.x, best.y, best.z); G.got++; for (const k of this.kites) if (k.on === 1 && k !== best && k.ch === G.want) k.v = 1.5; d.do(G.got >= G.need ? 'learn' : 'snatch', { ch: best.ch, L: best.L, fall: best.from, last: G.got >= G.need, kite: best }); best.L = null; best.on = 0; best.off = 0; return true;
  }

  // ---------- words ----------
  /** For every letter of the word a balloon comes up behind him; in an arc over his roof they wait for their letters. */
  lay(word, edge = 0) {
    this.edge = edge; // css px: from here on to the right buttons lie over the sky
    this.finish(); this.clear(); const d = this.d, n = word.length, S = d.sky, wet = S?.up > .3 || S?.wet?.(), y = wet ? 4.02 /* above the umbrella */ : 3.24 + (d.cut.tall || 0) + (d.kind === 'snow' ? .1 : 0), gap = n > 5 ? .53 : n > 4 ? .58 : .66; this.word = word; this.wet = wet; d.loft = wet ? 1.6 : 1.5; d.reframe(); d.stop();
    this.row = [...word].map((ch, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, k = this.kites.find(q => !q.on) || { g: this.balloon(this.kites.length) }; if (!this.kites.includes(k)) this.kites.push(k); k.on = 2; return { ch, i, k, L: this.get(ch), x: (i - (n - 1) / 2) * gap, y: y - (wet || n < 4 ? .12 : .42) * u * u - (i % 2 ? .05 : 0), z: .8 + (i % 2 ? .1 : 0), s: n > 5 ? .5 : .56, t0: d.calm ? -9 : this.t + .15 + .1 * i, w: random() * 9, dy: 0, v: 0, on: 0, p: V() }; }); return Promise.all(this.row.map(r => r.L.ready));
  }
  /** Letter i flies up from its tile (or from the finger, px on the picture) and hangs itself onto its balloon. */
  set(i, px, tile) { const r = this.row[i], d = this.d, O = d.out, e = O && !d.calm && r?.L.ok && tile?.firstElementChild?.getBoundingClientRect(); if (!r || r.on) return false; r.by = V((r.x || .1) > 0 ? 1.75 : -1.75, r.y + .5, r.z + .75); if (e?.height) { const v = d.canvas.getBoundingClientRect(), z = d.cam.position.z * .36; r.from = O.at(e.left + e.width / 2 - v.left, e.top + e.height / 2 - v.top, z); r.s0 = e.height * .71 / O.dots(z); r.T = .78; r.on = this.t; r.L.g.position.copy(r.from); r.L.g.scale.setScalar(r.s0); r.L.g.visible = true; O.take(r.L.g, .8 * max(r.L.w, r.L.h), tile.closest('.care')); tile.classList.add('off'); d.dirty = true; return true; } const S = d.playbox.under(px ?? d.playbox.page(V(r.x, 0, 1.5)).x, d.h - 2, 1.5); r.from = V(S.x, S.y - .3, 1.5); r.by = V((r.x || S.x || .1) > 0 ? 1.75 : -1.75, r.y + .5, r.z + .75); r.on = d.calm ? this.t - 9 : this.t; d.dirty = true; return true; }
  no() { this.nope = this.t; }
  jump() { this.row.forEach(r => { r.v += 1.5; }); }
  /** The whole word is done with, or given up: the balloons fly off, or everything is gone at once. */
  clear(fly) { if (fly && this.row.length && !this.d.calm) { for (const r of this.row) r.off = r.off || this.t + random() * .25; return; } for (const r of this.row) { this.free(r.L); r.k.on = 0; r.k.g.visible = false; r.k.g.scale.setScalar(1); } this.row = []; if (this.word) { this.word = ''; this.d.loft = 0; this.d.reframe(); } }

  /** What he does with his head meanwhile. */
  pose(p) {
    const d = this.d, t = this.t; if (d.act || d.mood !== 'idle') return; const no = t - this.nope; if (no < .8) { const e = ss(0, .1, no) * (1 - ss(.55, .8, no)); face(p, 'ponder', e); p.hy += sin(no * 17) * .2 * e; } else if (this.game) { const k = this.kites.filter(q => q.on && q.y > 1.2).sort((a, b) => (b.ch === this.game.want) - (a.ch === this.game.want))[0]; face(p, 'open'); if (k) { p.lx = clamp((k.x - d.s.px) * .45, -.9, .9); p.ly = clamp((k.y - 1.9) * .4, -.2, .85); p.hy += p.lx * .3; p.hx -= p.ly * .22; } }
    else if (this.word) { face(p, 'open'); const q = this.row.find(r => !r.on) || this.row[this.row.length - 1]; if (q && !q.off) { p.ly = .8; p.hx -= .15; p.lx = clamp(q.x * .6, -.8, .8); p.hy += p.lx * .22; } }
  }
  step(dt) {
    const d = this.d; this.t += dt; const t = this.t, y0 = this.ground;
    // hidden around him
    let shine = null; for (const h of this.hid) {
      const L = h.L, q = h.is; if (h.held || !L.ok) continue; const on = this.room(h); h.vis = clamp(h.vis + (on ? dt * 2.6 : -dt * 5)); const a = on ? back(h.vis) : h.vis, s = q.size; L.g.visible = h.vis > .01; if (!L.g.visible) { L.shade.visible = false; if (h.kite) h.kite.g.visible = false; continue; }
      let hop = 0, tilt = 0; if (h.vis > .95 && t > h.next) { const k = t - h.next; if (!d.calm) { hop = k < .32 ? sin(k / .32 * PI) * .07 : 0; tilt = sin(k * 21) * .09 * (1 - ss(.2, .7, k)); } if (k < .85) shine = [h, k]; if (k > .9) h.next = t + 5 + random() * 4; } h.near = on;
      if (q.on) { if (L.g.parent !== d[q.on]) d[q.on].add(L.g); L.g.position.set(q.at[0], q.at[1] + .5 * s * L.h * a + hop - .02 + (d.kind === 'snow' ? .04 : 0), q.at[2]); L.shade.visible = false; }
      else if (q.pole) { const at = d.yule ? q.tree : q.at; if (d.post) d.along(d.kind === 'snow' && !d.yule ? q.low : at[1], L.g.position, at[0], at[2]); L.g.position.y += hop; L.shade.visible = false; } else { const bob = q.fly && !d.calm ? .05 * sin(t * 1.1 + h.w) : 0; L.g.position.set(h.p.x + bob * .8, q.fly ? h.p.y + bob + (1 - h.vis) * 1.6 : y0 + h.p.y + (.5 * L.h * s - (q.sink || 0)) * a + hop - (q.far > .3 ? 0 : (1 - h.vis) * .4), h.p.z); if (!q.fly && !h.p.y) this.under(L, h.p.x, h.p.z, h.vis, hop); }
      L.g.rotation.set(q.turn[0], q.turn[1], q.turn[2] + tilt); L.g.scale.setScalar(max(.001, s * (q.fly ? 1 : a)));
      if (q.fly) { const k = h.kite || (h.kite = { g: this.balloon(1) }); k.g.visible = true; k.g.position.copy(L.g.position); k.g.position.y += .5 * s + .47; k.g.scale.setScalar(.84); k.g.rotation.z = .05 * sin(t * 1.1 + h.w); }
    }
    const m = this.glint; if (shine) { const [h, k] = shine, L = h.L; m.visible = true; L.g.getWorldPosition(m.position); m.position.add(V(L.w * h.is.size * .34, h.is.size * .36, .22)); m.scale.setScalar(.46 * ss(0, .22, k) * (1 - ss(.4, .85, k)) + .001); m.material.rotation = k * 1.1; } else m.visible = false;
    // under the balloons
    const G = this.game, S = d.sky; if (G && t > G.next && !d.act) { const up = this.kites.filter(k => k.on === 1); if (up.length < 5) { const seen = up.some(k => k.ch === G.want && k.y < 3), ch = !seen && (G.since > 1 || random() < .45) ? G.want : G.pool[random() * G.pool.length | 0] || G.want; G.since = ch === G.want ? 0 : G.since + 1; const lo = (S ? S.left(-.8) : -2.8) + .42, hi = (S ? S.right(-.8) : 2) - .42; let x = 0, best = -1; for (let i = 0; i < 9; i++) { const q = lo + random() * (hi - lo), far = -(abs(q + 2.3) < .52 ? .6 : 0) + min(9, ...up.map(k => abs(k.x - q) + max(0, k.y) * .3)) - (abs(q) < 1 ? .25 : 0); if (far > best) { best = far; x = q; } } this.rise(ch, x); G.next = t + 1.25 + random() * .5; } }
    for (const k of this.kites) if (k.on === 1) { k.t += dt; k.y += k.v * dt; const x = k.x + .09 * sin(t * .9 + k.w) + (d.gust || 0) * .3, no = t - k.shy, wob = no < .7 ? sin(no * 26) * .2 * (1 - no / .7) : 0; k.g.visible = true; k.g.position.set(x, k.y + .85, k.z); k.g.rotation.z = .07 * sin(t * 1.2 + k.w) + wob * .4; const big = this.lure && k.ch === G?.want ? 1 + (d.calm ? .12 : .1 + .09 * sin(t * 6)) : 1; k.g.scale.setScalar(big); const L = k.L; L.g.visible = L.ok; L.g.position.set(x + .02 * sin(t * 1.4 + k.w), k.y, k.z); L.g.rotation.set(0, .16 * sin(t * .8 + k.w), .06 * sin(t * 1.3 + k.w) + wob); L.g.scale.setScalar(.58 * big); L.shade.visible = false; if (k.y > (S ? S.ceiling(k.z) : 6) + .7) this.drop(k); }
    // over his roof
    if (this.word) { let left = 0, sh = 0, high = 0; if (this.edge && this.row.length) { const r = this.row[this.row.length - 1], B = d.playbox; sh = clamp(B.under(this.edge, B.page(V(0, r.y, r.z)).y, r.z).x - r.x - r.s * r.L.w * .5 - .03, -.7, 0); } for (const r of this.row) { const L = r.L, g = r.k.g, u = clamp((t - r.t0) / 1.15), e = 1 - (1 - u) ** 3, B = .8, sway = d.calm ? 0 : 1; r.v += (-r.dy * 90 - r.v * 6.5) * min(dt, .04); r.dy = clamp(r.dy + r.v * min(dt, .04), -.3, .3); const away = r.off && t > r.off ? t - r.off : 0, x = r.x * mix(.35, 1, ss(.3, .85, u)) /* from behind him they spread out */ + sh * ss(.3, .85, u) + sway * (.035 * sin(t * .9 + r.w) + (d.gust || 0) * .2), y = mix(-1.1, r.y, e) + r.dy + sway * .025 * sin(t * 1.3 + r.w) + away * away * 2.6 + away * .6, z = mix(-1.05, r.z, ss(.45, .8, u)), T = r.T || .62, full = r.on && t - r.on >= T && !r.gone;
      r.p.set(x, y, z); if (away < 1.7) left++; g.visible = L.ok && u > 0 && away < 1.7; g.scale.setScalar(B); g.position.set(x, y + r.s * .5 + .445 + (full ? 0 : .07), z); g.rotation.z = sway * .06 * sin(t * 1.1 + r.w) + r.v * .02; L.shade.visible = false; if (r.gone) { L.g.visible = false; continue; } if (r.held) continue; if (!r.on || !L.ok) { L.g.visible = false; continue; } const q = clamp((t - r.on) / T), f = q * q * (3 - 2 * q); if (r.s0 && q < 1 && d.out) d.out.high = high = max(high, ss(0, .3, q)); L.g.visible = away < 1.7;
      if (q < 1) { L.g.position.copy(quad(r.from, r.by, r.p, f)); L.g.rotation.set(0, 0, 2 * PI * (1 - f) * (r.by.x > 0 ? 1 : -1)); } else { if (!r.there) { r.there = 1; r.v -= 1.9; d.onLetter?.('land', r.ch, x, r.i); } L.g.position.copy(r.p); L.g.rotation.set(0, sway * .14 * sin(t * .8 + r.w), sway * .05 * sin(t * 1.3 + r.w) + r.v * .05); } L.g.scale.setScalar(r.s0 ? mix(r.s0, r.s, f) : r.s); }
      if (!left) this.clear(); }
  }
}

// ---------- how he learns one ----------
const quad = (A, C, B, u, o = V()) => { const w = 1 - u; return o.set(w * w * A.x + 2 * u * w * C.x + u * u * B.x, w * w * A.y + 2 * u * w * C.y + u * u * B.y, w * w * A.z + 2 * u * w * C.z + u * u * B.z); };
const glass = d => d.visor.localToWorld(V(.012, 0, .3));
/** The letter comes into his hands: from its place, or down from its balloon. T0: when he has it, T1: when he holds it with both hands. */
function fetch(p, k, d, a) {
  const A = d.abc, o = a.opt, m = a.mem, L = o.L, F = d.front, H = d.body.localToWorld(V(0, .66, .88 + F)), size = .62; if (!m.S) { m.S = o.fall ? o.fall.clone() : L.g.getWorldPosition(V()); m.r = L.g.rotation.clone(); m.s = L.g.getWorldScale(V()).x; m.side = (o.fall ? m.S.x : m.S.x - (d.s.px || 0)) > 0 ? 1 : -1; m.i = m.side > 0 ? 1 : 0; if (L.g.parent !== d.scene) d.scene.add(L.g); m.C = o.fall ? V(m.side * max(1.42, min(1.7, abs(m.S.x))), 1, .1) : o.roof ? V(m.side * 1.36, 1.15, .3) : m.S.clone(); }
  const T0 = m.T0 = o.fall ? .86 : o.roof ? .95 : .5, T1 = m.T1 = T0 + .52, s = m.side, g = L.g; L.shade.visible = false; g.visible = true; let at;
  if (k < T0) { // his arm is on the way
    if (o.fall) { const u = clamp(k / T0), x = mix(m.S.x, m.C.x, ss(0, .62, u)); at = V(x, mix(m.S.y, m.C.y, u * u) + .3 * sin(PI * min(1, u * 1.6)) * (1 - u), mix(m.S.z, m.C.z, u)); g.rotation.set(0, 0, -s * 2 * PI * ss(.05, .95, u) * (d.calm ? 0 : 1)); face(p, 'wide'); p.lx = clamp(at.x * .5, -.9, .9); p.ly = clamp((at.y - 1.7) * .6, -.6, .9); p.hy = p.lx * .34; p.hx = -.18 * p.ly; }
    else if (o.roof) { // it is on his own roof: he shakes his head until it slides down at the side
      const q = ss(0, .1, k) * (1 - ss(.42, .55, k)), u = clamp((k - .34) / (T0 - .34)); p.hz = sin(k * 32) * .13 * q; face(p, 'bliss'); if (u > 0) face(p, 'wide'); at = quad(m.S, V(s * 1.7, m.S.y + .5, .3), m.C, u); at.x += .04 * sin(k * 32) * q; g.rotation.set(0, 0, m.r.z - s * 2.4 * u * (1 - u) * 4 * .5); p.lx = .7 * s * ss(.3, .6, k); p.ly = .3 * (1 - u); p.hy += .2 * s * ss(.4, .7, k); }
    else { at = m.S.clone(); face(p, 'open'); const e = ss(0, .18, k), f = V().copy(at).sub(d.root.position); p.lx = clamp(f.x * .7, -.9, .9) * e; p.ly = clamp((f.y - 1.2) * .7, -.8, .5) * e; p.hy += .3 * p.lx; p.hx += .1 * e; p.bx += .05 * e; p.bz -= .05 * s * e; if (k > T0 - .06) g.rotation.z = m.r.z + .1 * sin(k * 60); }
    const t0 = o.fall || o.roof ? T0 - .42 : .14, to = (o.fall || o.roof ? m.C : m.S).clone(); to.x -= .02 * s; if (k > t0) long(d, m.i, to, (k - t0) / (T0 - t0 - .02));
    const e = ss(0, .25, k); hands(p, m.i ? [.62, .5, .3] : null, m.i ? null : [.62, .5, .3], e);
  } else {
    once(d, 'take', () => { A.grab = 1; d.v.sq += 1; d.onLetter?.('take', o.ch, m.C.x); m.S2 = g.position.clone(); m.r2 = g.rotation.clone(); m.s2 = g.scale.x; });
    const u = clamp((k - T0) / (T1 - T0)), q = 1 - (1 - u) ** 2.2, out = V(s * max(1.34 - .3 * (m.S2.z > .4), min(1.6, abs(m.S2.x))), max(m.S2.y, .8) + (s > 0 ? m.S2.x > 1.05 && d.sky?.sits ? .8 : .3 : d.house?.here ? .25 + 1.05 * d.house.g.is.tall * d.house.g.is.k : .3) /* over the ears of the cat or the visitor */, m.S2.z > .4 ? 1.05 : .72); at = quad(m.S2, out, H, q); const size1 = mix(m.s2, size, q); g.scale.setScalar(size1); g.rotation.set(mix(m.r2.x, -.06, q), mix(m.r2.y, 0, q), mix(m.r2.z % (2 * PI), 0, q)); const W = L.w * size / 2 + .05, y = .66 - UP - .02;
    if (u < 1) { const G = d.grips[m.i]; if (G) { G.k = G.on = 1; G.at.copy(at).add(V(s * L.w * size1 * .5 * q, -.03, -.06 * q)); } p.lx = .5 * s * (1 - q); p.ly = -.4 * q; p.hy += .16 * s * (1 - q); face(p, 'open'); const e = ss(.35, 1, u); hands(p, [W, y, .8], [W, y, .8], e); }
    else { once(d, 'two', () => { const G = d.grips[m.i]; if (G) G.on = 0; a.far = 0; d.v.sq += .8; d.v.by -= .3; }); hands(p, [W, y, .8], [W, y, .8], 1); }
  }
  g.position.copy(at); return m.T1;
}
/** It turns once, shrinks and dives into his glass; there it lights up, and he says it. T: when it sets off. */
function into(p, k, d, a, T) {
  const o = a.opt, m = a.mem, L = o.L, u = clamp((k - T) / .5), H = d.body.localToWorld(V(0, .66, .88 + d.front)), g = L.g;
  if (u < 1) { const at = quad(H, V(H.x, 1.2, 1.85 + d.front), glass(d), u); g.position.copy(at); g.scale.setScalar(.62 * (1 + .25 * sin(PI * min(1, u * 1.5))) * (1 - .86 * u ** 2.6)); g.rotation.set(-.06 - .3 * u, 0, d.calm ? 0 : 2 * PI * ss(0, .9, u)); face(p, 'wide'); p.ly = mix(-.5, .1, u); p.hx = -.06 * u; const e = 1 - ss(.2, .9, u), W = L.w * .31 + .05; hands(p, [W, .62 - UP + .1 * u, .8], [W, .62 - UP + .1 * u, .8], e); return false; }
  once(d, 'in', () => { g.visible = false; d.sign = o.ch; d.v.hx -= 1.6; d.v.sq += 1.4; d.shine(); d.abc.burst(glass(d).add(V(0, 0, .2)), 16); d.onLetter?.('in', o.ch, 0); }); return true;
}
const leave = (d, a) => { const o = a?.opt || {}; d.sign = ''; for (const G of d.grips) if (G) G.on = 0; const A = d.abc; if (A && o.L) { if (o.h) { const i = A.hid.indexOf(o.h); if (i >= 0) A.hid.splice(i, 1); } A.free(o.L); } };
MOVES.learn = { d: 9, far: 9, arc: .22, start: (d, o) => { d.idle = null; if (o.h) { o.L = o.h.L; o.h.held = 1; o.roof = o.h.is.on; if (o.h.kite) { o.h.kite.g.visible = false; o.fall = o.L.g.position.clone(); d.abc.burst(o.fall.clone().add(V(0, .7, 0)), 9); d.onLetter?.('pop', o.ch, o.fall.x); } } }, end: leave,
  f(p, k, d, a) {
    const o = a.opt, m = a.mem, L = o.L; if (!L.ok) { a.t0 = d.t; return; } const T1 = m.T1 && k > m.T1 ? m.T1 : fetch(p, k, d, a); if (k < T1) return; const q = k - T1, TRY = .42, GO = o.last ? .5 : 1.75, y = .66, H = d.body.localToWorld(V(0, y, .88 + d.front)), W = L.w * .31 + .05;
    if (q < GO) { // what is this? he turns it a little and tries it, very quietly
      a.far = 0; once(d, 'two', () => { const G = d.grips[m.i]; if (G) G.on = 0; d.v.sq += .8; }); const w = sin(q * 5.2) * ss(0, .3, q); L.g.position.copy(H); L.g.position.y += .015 * sin(q * 4); L.g.scale.setScalar(.62); L.g.rotation.set(-.06, .3 * w, .05 * w); hands(p, [W, y - .02 - UP, .8], [W, y - .02 - UP, .8], 1); face(p, 'ponder'); p.ly = -.75; p.hx = .13; p.hz = .09 * sin(q * 2.4); if (!o.last && q > TRY) once(d, 'try', () => d.onLetter?.('try', o.ch, 0)); return; }
    if (!into(p, q, d, a, GO)) return; const r = q - GO - .5; hands(p, [.66, .52, .4], [.66, .52, .4], 1 - ss(.1, .3, r)); face(p, 'grin');
    if (r > .16) once(d, 'say', () => { d.onLetter?.('say', o.ch, 0); d.v.by = 2.7; d.v.sq = -2.2; }); const e = ss(.12, .28, r) * (1 - ss(1.35, 1.7, r)); hands(p, [1.04, .84 + .05 * sin(k * 11), .22], [1.04, .84 - .05 * sin(k * 11), .22], e); p.hz = .05 * sin(k * 5.5) * e; p.bz = -.03 * sin(k * 5.5) * e; p.blush = .7 * ss(.2, .5, r);
    if (r > 1.35) once(d, 'off', () => { d.sign = ''; d.hearts(o.last ? 9 : 5, .8); d.v.sq += 1.6; if (o.last) { d.confetti(); d.v.by = 3; } d.onLetter?.('learnt', o.ch, 0); }); if (r > (o.last ? 2.6 : 2.1)) d.stop();
  } };
/** In the game: he snatches it and it is in his glass at once. */
MOVES.snatch = { d: 6, far: 9, arc: .22, start: d => { d.idle = null; }, end: leave, f(p, k, d, a) {
  const o = a.opt, m = a.mem; if (!o.L.ok) { a.t0 = d.t; return; } const T1 = m.T1 && k > m.T1 ? m.T1 : fetch(p, k, d, a); if (k < T1) return; a.far = 0; const q = k - T1; if (!into(p, q, d, a, .06)) return; const r = q - .56; face(p, 'grin'); if (r > .1) once(d, 'say', () => { d.onLetter?.('say', o.ch, 0); d.v.by = 1.9; d.v.sq = -1.5; }); const e = ss(.05, .2, r) * (1 - ss(.7, .95, r)); hands(p, [1.0, .8, .22], [1.0, .8, .22], e); if (r > .95) { d.sign = ''; d.stop(); } } };
/** All letters hang on their balloons: one after the other they dive into his glass, where the word grows, and he says it. */
MOVES.speak = { d: 9, start: d => { d.idle = null; }, end: (d, a) => { d.sign = ''; const A = d.abc; if (A) for (const r of A.row) if (r.held && !r.gone) { r.gone = 1; r.held = 0; } A?.clear(1); }, f(p, k, d, a) {
  const A = d.abc, m = a.mem, R = A.row, n = m.n || (m.n = R.length) /* the balloons are gone before he has finished */, STEP = n > 5 ? .17 : .2, T0 = .34, FLY = .46, END = T0 + STEP * (n - 1) + FLY; if (!n) return d.stop();
  if (k < END + .05) { const e = ss(0, .3, k); face(p, 'open'); p.ly = .8 * (1 - ss(T0, END, k)); p.hx -= .15 * p.ly; hands(p, [.74, .74, .5], [.74, .74, .5], e); }
  for (const r of R) { const t0 = T0 + r.i * STEP, u = clamp((k - t0) / FLY); if (u <= 0 || r.gone || !r.L.ok) continue; const g = r.L.g; if (!r.held) { r.held = 1; r.off = A.t; r.at = g.position.clone(); d.onLetter?.('dive', r.ch, r.x, r.i); } if (u >= 1) { r.gone = 1; r.held = 0; g.visible = false; d.sign = o1(a, r.i); d.v.hx -= .7; d.v.sq += .7; A.burst(glass(d).add(V(0, 0, .2)), 5); d.onLetter?.('in', r.ch, 0, r.i); continue; } const w = u * u * (1.6 - .6 * u); g.visible = true; g.position.copy(quad(r.at, V(r.at.x * .8, r.at.y - .1, (A.wet ? 3.3 : 2) + d.front), glass(d), w)); g.scale.setScalar(r.s * (1 + .2 * sin(PI * min(1, u * 1.4))) * (1 - .84 * u ** 2.4)); g.rotation.set(-.25 * u, 0, d.calm ? 0 : -2 * PI * ss(0, .95, u) * (r.x > 0 ? -1 : 1)); }
  const q = k - END; if (q < .05) return; face(p, 'grin'); if (q > .3) once(d, 'say', () => { d.onLetter?.('word', A.word, 0); d.v.by = 3; d.v.sq = -2.2; d.shine(); }); const e = ss(.2, .4, q) * (1 - ss(1.7, 2.1, q)), w = sin(q * 9); hands(p, [1.05, .88 + .06 * w, .2], [1.05, .88 - .06 * w, .2], max(e, 1 - ss(.05, .25, q))); p.hz = .06 * w * e; p.bz = -.03 * w * e; p.blush = .7 * e; if (q > 1.75) once(d, 'off', () => { d.sign = ''; d.hearts(6, .8); d.onLetter?.('spoken', A.word, 0); }); if (q > 2.4) d.stop();
} };
const o1 = (a, i) => a.opt.text.slice(0, i + 1);
/** He says a letter or a word that he knows: a letter is on his glass meanwhile, a word is in his whole body. */
MOVES.utter = { d: 2.1, start: (d, o) => { if ([...(o.text || '')].length === 1) d.sign = o.text; }, end: d => { d.sign = ''; }, f(p, k, d, a) { const o = a.opt, e = ss(0, .16, k) * (1 - ss(1.6, 2, k)), one = !!d.sign; face(p, 'grin'); if (k > .14) once(d, 'say', () => { d.onLetter?.(one ? 'say' : 'word', o.text, 0); d.v.by = one ? 1.7 : 2.8; d.v.sq = -2; if (!one) { d.abc?.jump(); d.shine(); } }); const w = sin(k * 9); hands(p, one ? [.5, .7, .55] : [1.05, .86 + .06 * w, .2], one ? [.5, .7, .55] : [1.05, .86 - .06 * w, .2], e); p.hz = .06 * w * e; p.bz = -.03 * w * e; p.blush = .7 * e; } };
