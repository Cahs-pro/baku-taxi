// keywords (no diacritics) ; answer ; another answer
export const KB=`novruz|bayram;Novruzda səməni qoyuruq, tonqaldan tullanırıq.;Bayramda şəkərbura, paxlava mütləq olmalıdır.
dolma;Yarpaq dolması qatıqla, əladır!
plov|as ;Plov toyun şahıdır. Qazmağını mən götürərəm.
qutab|kabab|lule;Göy qutabı ayranla yeyəsən, ləzzət eləyir.
cay|qehve;Armudu stəkanda çay, yanında mürəbbə. Başqa nə lazımdır?
icerisheher|iceriseher|qiz qalasi;İçərişəhərdə Qız Qalasına mütləq baxın, qədim yerdir.
alov qulle|flame;Alov Qüllələri gecə işıqlananda çox gözəl görünür.
bulvar|deniz|xezer;Dəniz kənarı bulvarda gəzmək yorğunluğu aparır.
heyder eliyev merkez;Heydər Əliyev Mərkəzinin dalğavari memarlığı məşhurdur.
paytaxt|azerbaycan;Azərbaycanın paytaxtı Bakıdır, pulumuz manatdır.
mugam|musiqi|mahni;Muğama qulaq asanda adam dincəlir.
kino|film|serial;Axşamlar ailə ilə film baxmağı xoşlayıram.;Bu yaxınlarda yaxşı film görməmişəm, siz nə tövsiyə edirsiniz?
kitab|oxu;Yatmazdan qabaq bir neçə səhifə oxuyuram.
aile|valideyn|ana|ata ;Ailə hər şeydən vacibdir. Sizinkilər necədir?
usaq|ovlad;Uşaqlar tez böyüyür, hər günün qədrini bilmək lazımdır.
evli|toy|sevgili;Toy söhbəti salmayın, qohumlar onsuz da soruşur!
dost;Yaxşı dost çətin gündə bilinir.
ders|universitet|imtahan|telebe;İmtahana az-az, amma hər gün hazırlaşmaq daha yaxşıdır.
maas|pul|bahaliq;Qiymətlər qalxıb, hesabla xərcləmək lazımdır.
kiraye|ev |menzil;Metroya yaxın ev rahatdır, amma kirayəsi baha olur.
yorgun|yuxu|yat;Yorğunsunuzsa, bir az dincəlin. Sükan arxasında yuxu təhlükəlidir.
xeste|agri|hekim;Keçmiş olsun. Keçmirsə, həkimə görünün.
stress|esebi|derd|kederli;Darıxmayın. Yaxın adamla danışmaq bəzən çox kömək edir.
xosbext|sevinc|ela|super;Nə gözəl! Sevindim.
idman|qacis|zal;Səhərlər parkda yarım saat gəzmək bəs edir.
telefon|internet;Telefona baxmaqdan boynum ağrıyır artıq.
alis|paltar|bazarliq;Səkkizinci kilometr bazarında hər şey tapılır.
it |pisik|heyvan;Həyətimizdəki pişiyə hamı yemək verir.
seyahet|seki|qebele|quba|lenkeran;Yayda Qəbələ, Quba sərin olur. Şəkidə də piti yeyin.
yay|isti;Yayda Bakı isti olur, su içməyi unutmayın.
qis|soyuq|kulek|xezri|gilavar;Xəzri əsəndə qalın geyinin, gilavar isə istilik gətirir.
yagis|qar;Yağışda yollar sürüşkən olur, yavaş sürün.
hobbi|bos vaxt;Boş vaxtda nərd oynayıram. Şeş-qoşa gətirməyi bacarıram!
zarafat|lətife|letife|gul;Sürücü soruşur: hara? Sərnişin: tez ol, gecikirəm. Sürücü: haraya gecikirsən? Sərnişin: onu da yolda fikirləşərik.
meslehet|ne edim;Tələsməyin, əvvəl bir stəkan çay için, sonra qərar verin.
arzu|xeyal;Arzum dəniz görən balkonlu evdir.
komek|bilirsen|ne soruse;Yol, saat, yemək, ailə, iş, hava, Bakı barədə soruşun.
bagisla|uzr|pardon;Heç nə olmaz.
gozel|tebrik|afərin|aferin;Sağ olun, lütf edirsiniz.
axmaq|sarsaq|pis adam;Gəlin mehriban danışaq.
seher yemeyi|nahar|sam yemeyi;Səhər pendir-çörək, şirin çay: günü belə başlamaq lazımdır.`.split('\n').map(l=>l.split(';'));
export const LINES={
in:['Salam! Gedək, zəhmət olmasa.','Salam, yaxşı ki tez gəldiniz.'],out:['Çox sağ olun, yaxşı yol!','Buyurun pulunuz. Sağ salamat qalın!'],
fast:['Bir az yavaş sürün, zəhmət olmasa!','Ay qardaş, təyyarə deyil ki!','Tələsmirik, ehtiyatlı olun.'],crash:['Vay! Ehtiyatlı olun!','Nəyə dəydik? Yaxşısınız?'],
slow:['Niyə dayandıq?','Tıxacdır, yoxsa?'],near:['Hey! Ehtiyatlı sürün!','Piyada var, görmürsünüz?'],exit:['Salam, taksiçi!','Maşınınız gözəldir!'],enter:['Yaxşı yol!','Uğurlar!'],
ask:['Bu gün işiniz necə keçir?','Səhər yeməyi yemisiniz?','Çayı şəkərlə içirsiniz, yoxsa mürəbbə ilə?','Neçə ildir sürücülük edirsiniz?','Axşam harada istirahət edirsiniz?','Novruzu necə qeyd edirsiniz?','Bakının hansı yerini çox sevirsiniz?','Uşaqlarınız var?','Futbola baxırsınız?','Yayda dənizə gedirsiniz?','Ən sevdiyiniz yemək hansıdır?','Bu maşını neçəyə verərsiniz?']};
