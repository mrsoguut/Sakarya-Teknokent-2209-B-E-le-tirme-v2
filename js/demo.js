const STORAGE_KEY = 'sau_teknokent_2209b_v3';

  const SUPPORT_OPTIONS = [
    'Laboratuvar Kullanımı',
    'Ekipman & Test Cihazı Desteği',
    'Sanayi Danışmanı Mentörlüğü',
    'Saha & Veri Seti Erişimi',
    'Prototip & Sarf Malzeme Desteği',
    'Yazılım Lisansı & Bulut Sunucu',
    'Aday Mühendislik / Staj Önceliği'
  ];

  const DEFAULT_COMPANIES = [
    {
      id: 'comp-1',
      name: 'YapıTek Mühendislik Ar-Ge Ltd.',
      sector: 'Yapı Teknolojileri & BIM',
      location: 'Sakarya Teknokent B Blok',
      industrialAdvisor: 'Yük. İnş. Müh. Serkan Yılmaz'
    },
    {
      id: 'comp-2',
      name: 'Kuzey Marmara Akıllı Yapılar A.Ş.',
      sector: 'Yapı Sağlığı İzleme & Yapay Zeka',
      location: 'Sakarya Teknokent Ar-Ge 2',
      industrialAdvisor: 'Dr. Burak Aydın'
    },
    {
      id: 'comp-3',
      name: 'BilişimX Yazılım ve Bulut A.Ş.',
      sector: 'Kurumsal SaaS & Yapay Zeka',
      location: 'Sakarya Teknokent A Blok',
      industrialAdvisor: 'Mehmet Caner Öztürk'
    },
    {
      id: 'comp-4',
      name: 'WiMap Konum & IoT Sistemleri',
      sector: 'İç Mekan Konumlandırma & IoT',
      location: 'Sakarya Teknokent Kuluçka',
      industrialAdvisor: 'Emre Kılıç'
    }
  ];

  const DEFAULT_ACADEMICS = [
    {
      id: 'acad-1',
      name: 'Doç. Dr. Hakan Aydın',
      department: 'İnşaat Mühendisliği Bölümü',
      email: 'haydin@sakarya.edu.tr'
    },
    {
      id: 'acad-2',
      name: 'Dr. Öğr. Üyesi Selin Karahan',
      department: 'Bilgisayar Mühendisliği Bölümü',
      email: 'skarahan@sakarya.edu.tr'
    },
    {
      id: 'acad-3',
      name: 'Prof. Dr. Murat Özkan',
      department: 'Elektrik-Elektronik Mühendisliği',
      email: 'mozkan@sakarya.edu.tr'
    }
  ];

  const DEFAULT_TOPICS = [
    {
      id: 'top-1',
      companyId: 'comp-1',
      title: 'Betonarme Yapılarda Mevzuat Uyumlu Otomatik Donatı Detaylandırma ve Metraj Yazılımı',
      category: 'Yapı Teknolojileri & Yazılım',
      summary: 'TBDY-2018 ve TS-500 kurallarına göre 2B/3B paftalardan otomatik metraj çıkaran ve hata kontrolü yapan bitirme projesi.',
      departments: ['İnşaat Mühendisliği', 'Bilgisayar Mühendisliği'],
      teamSize: '2–3 Öğrenci',
      requiredSkills: ['AutoCAD', 'SAP2000', 'Python'],
      supports: [
        'Laboratuvar Kullanımı',
        'Sanayi Danışmanı Mentörlüğü',
        'Yazılım Lisansı & Bulut Sunucu',
        'Saha & Veri Seti Erişimi'
      ],
      isClosed: false
    },
    {
      id: 'top-2',
      companyId: 'comp-2',
      title: 'İHA (Dron) Görüntüleri Üzerinden Köprü ve Viyadüklerde Kılcal Çatlak Tespiti',
      category: 'Yapay Zeka & Yapı Sağlığı',
      summary: 'Sahadan toplanan yüksek çözünürlüklü beton yüzey görüntülerinde derin öğrenme tabanlı hasar segmentasyonu ve raporlama modülü.',
      departments: ['Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'İnşaat Mühendisliği'],
      teamSize: '2–3 Öğrenci',
      requiredSkills: ['Python', 'OpenCV', 'PyTorch'],
      supports: [
        'Ekipman & Test Cihazı Desteği',
        'Saha & Veri Seti Erişimi',
        'Yazılım Lisansı & Bulut Sunucu',
        'Sanayi Danışmanı Mentörlüğü'
      ],
      isClosed: false
    },
    {
      id: 'top-3',
      companyId: 'comp-4',
      title: 'Sanayi Tesisleri İçin Düşük Güç Tüketimli UWB & BLE Hibrit İç Mekan Konum Takip Sistemi',
      category: 'IoT & Gömülü Sistemler',
      summary: 'Kapalı üretim sahalarında personel ve ekipman konumunu santimetre hassasiyetinde izleyen donanım-yazılım prototipi.',
      departments: ['Elektrik-Elektronik Mühendisliği', 'Bilgisayar Mühendisliği'],
      teamSize: '2–3 Öğrenci',
      requiredSkills: ['IoT', 'ESP32 / STM32', 'Python'],
      supports: [
        'Laboratuvar Kullanımı',
        'Ekipman & Test Cihazı Desteği',
        'Prototip & Sarf Malzeme Desteği',
        'Sanayi Danışmanı Mentörlüğü'
      ],
      isClosed: false
    },
    {
      id: 'top-4',
      companyId: 'comp-3',
      title: 'KOBİ Ar-Ge Merkezleri İçin Doğal Dil İşleme Destekli Doküman ve Patent Ön Araştırma Asistanı',
      category: 'Yapay Zeka & Kurumsal SaaS',
      summary: 'Teknik şartnameler ve patent özetleri üzerinde anlamsal arama ve benzerlik analizi yapan web tabanlı bitirme projesi.',
      departments: ['Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Endüstri Mühendisliği'],
      teamSize: '2–4 Öğrenci',
      requiredSkills: ['Python', 'REST API', 'SQL'],
      supports: [
        'Yazılım Lisansı & Bulut Sunucu',
        'Sanayi Danışmanı Mentörlüğü',
        'Aday Mühendislik / Staj Önceliği'
      ],
      isClosed: false
    }
  ];

  const DEFAULT_APPLICATIONS = [
    {
      id: 'app-1',
      topicId: 'top-1',
      academicId: 'acad-1',
      groupName: 'Yapı & BIM Otomasyon Grubu',
      students: [
        { fullName: 'Ahmet Kaan Yılmaz', dept: 'İnşaat Mühendisliği', grade: '4. Sınıf', email: 'ahmet.yilmaz@ogr.sakarya.edu.tr', phone: '0532 410 22 11', isLead: true },
        { fullName: 'Burak Mert Özdemir', dept: 'İnşaat Mühendisliği', grade: '4. Sınıf', email: 'burak.ozdemir@ogr.sakarya.edu.tr', phone: '0541 318 45 90', isLead: false },
        { fullName: 'Dilara Çetin', dept: 'İnşaat Mühendisliği', grade: '3. Sınıf', email: 'dilara.cetin@ogr.sakarya.edu.tr', phone: '0553 712 88 34', isLead: false }
      ],
      projectProposalNote: 'TBDY-2018 yönetmelik kontrollerini Python kural motoruyla otomatikleştirip AutoCAD çıktılarıyla entegre edeceğiz.',
      academicNotes: [
        { id: 'an-1', text: 'Ekibimiz haftada 2 gün firmanın Teknokent ofisindeki çalışma alanında bulunabilir.', createdAt: '08.12.2026 11:20' }
      ],
      submittedAt: '08.12.2026 11:15',
      status: 'pending_admin', // 'pending_admin' | 'approved_for_company' | 'rejected_by_admin' | 'matched_by_company'
      adminNote: '',
      adminReviewedAt: '',
      companyNote: ''
    },
    {
      id: 'app-2',
      topicId: 'top-1',
      academicId: 'acad-2',
      groupName: 'CAD Veri Ayrıştırma Yazılım Grubu',
      students: [
        { fullName: 'Zeynep Sude Demir', dept: 'Bilgisayar Mühendisliği', grade: '4. Sınıf', email: 'zeynep.demir@ogr.sakarya.edu.tr', phone: '0535 619 30 42', isLead: true },
        { fullName: 'Mert Canpolat', dept: 'Yazılım Mühendisliği', grade: '3. Sınıf', email: 'mert.canpolat@ogr.sakarya.edu.tr', phone: '0544 820 19 77', isLead: false }
      ],
      projectProposalNote: 'DXF/DWG katman verilerini Python ezdxf kütüphanesiyle ayrıştırıp web tabanlı metraj doğrulama arayüzü geliştireceğiz.',
      academicNotes: [],
      submittedAt: '07.12.2026 15:10',
      status: 'approved_for_company',
      adminNote: 'Yazılım odaklı çözüm yaklaşımı uygun bulunarak firmaya iletildi.',
      adminReviewedAt: '08.12.2026 09:30',
      companyNote: ''
    },
    {
      id: 'app-3',
      topicId: 'top-1',
      academicId: 'acad-3',
      groupName: 'Sensör & Dijital İkiz Entegrasyon Grubu',
      students: [
        { fullName: 'Kerem Taşdemir', dept: 'Elektrik-Elektronik Müh.', grade: '4. Sınıf', email: 'kerem.tasdemir@ogr.sakarya.edu.tr', phone: '0538 910 44 12', isLead: true },
        { fullName: 'Sinem Yıldız', dept: 'İnşaat Mühendisliği', grade: '4. Sınıf', email: 'sinem.yildiz@ogr.sakarya.edu.tr', phone: '0531 205 63 89', isLead: false }
      ],
      projectProposalNote: 'BIM metraj verilerini şantiye saha ölçüm sensörleriyle eşleştiren kontrol modülü geliştireceğiz.',
      academicNotes: [],
      submittedAt: '07.12.2026 16:40',
      status: 'approved_for_company',
      adminNote: 'Disiplinlerarası ekip yapısı onaylanarak firmaya iletildi.',
      adminReviewedAt: '08.12.2026 09:45',
      companyNote: ''
    }
  ];

// Beş konu sınırını test edebilmek için iki ek örnek.
DEFAULT_TOPICS.push(
  {id:'top-5',companyId:'comp-3',title:'Üretim hattında enerji tüketimi tahmini',category:'Enerji',summary:'Sayaç verilerinden vardiya bazında tüketim tahmini.',departments:['Endüstri Mühendisliği'],teamSize:'1–3 Öğrenci',requiredSkills:['SQL'],supports:['Saha & Veri Seti Erişimi'],isClosed:false},
  {id:'top-6',companyId:'comp-4',title:'Depo içi malzeme akışı analizi',category:'Lojistik',summary:'Konum kayıtları ile malzeme hareketlerinin modellenmesi.',departments:['Endüstri Mühendisliği'],teamSize:'1–2 Öğrenci',requiredSkills:['Simülasyon'],supports:['Sanayi Danışmanı Mentörlüğü'],isClosed:false}
);
DEFAULT_TOPICS.forEach(t=>t.contactEmail=t.companyId+'@example.org');
