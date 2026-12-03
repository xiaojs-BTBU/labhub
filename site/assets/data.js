/* 语言工具：T(中文, 英文)；tr(对象, 字段) 优先取 字段_en */
const tr = (o, k) => (window.EN && o[k + '_en']) || o[k];

/* =====================================================================
   实验室内容数据：在这里补充论文、专利、项目、照片和联系方式。
   照片文件放在与 index.html 同级的 photos 文件夹中。
   格式示例（删除行首的 // 即可生效）：
   papers:   { year: 2025, authors: "Wu H, ...", title: "...", journal: "Food Chemistry", volume: "450", pages: "139000", doi: "10.xxxx/xxxx" }
   patents:  { year: 2024, authors: "吴华, ...", title: "一种……的方法", number: "ZL 2024 1 xxxxxxx.x" }
   projects: { year: 2023, title: "项目名称", source: "国家自然科学基金青年科学基金", role: "主持" }
   photos:   { src: "photos/gcms.jpg", caption: "气相色谱-质谱联用仪" }
   news:     { date: "2026-11-20", title: "……论文被 Food Chemistry 接收", text: "一句话说明", link: "" }
   facilities: { name: "气相色谱-质谱联用仪", model: "品牌 型号", text: "用途说明", img: "photos/xxx.jpg" }
   members:  在读学生 { name: "张三", name_en: "San Zhang", role: "硕士研究生", year: "2024", topic: "研究课题", topic_en: "Research topic", photo: "photos/people/zhangsan.jpg" }
             （来自《学生信息登记表.xlsx》，只收录「同意在网站公开展示」为「是」的同学；邮箱不写入网站）
             role 可选：博士后、博士研究生、硕士研究生、本科生
   alumni:   往届学生 { name: "李四", name_en: "Si Li", degree: "硕士", year: "2023", topic: "毕业论文题目或研究方向", topic_en: "...", now: "毕业去向（可留空）", now_en: "..." }
             year 只写 4 位年份，网站自动显示为「2024 级 / Entered 2024」「2023 届 / Class of 2023」
   以上各类为空时，对应栏目和导航链接会自动隐藏（研究成果栏目除外）。
   ===================================================================== */
const LAB = {
  news: [
    { date: "2026-09-14", title: "薰衣草精油缓解皮质醇应激损伤的研究在线发表于 Scientific Reports", text: "研究发现薰衣草精油可协调表皮 GABA 支路与核苷酸代谢，缓解皮质醇诱导的应激损伤。吴华为通讯作者。", link: "https://doi.org/10.1038/s41598-026-71069-1",
      title_en: "Paper on lavender oil and cortisol-induced stress damage published online in Scientific Reports", text_en: "The study reports that lavender essential oil coordinates the epidermal GABA shunt and nucleotide turnover to reduce cortisol-induced stress damage. Hua Wu is the corresponding author." },
    { date: "2026-08-03", title: "丁香与肉桂精油协同抗龋研究在线发表于 Flavour and Fragrance Journal", text: "两种精油联用对变异链球菌表现出协同抑菌作用，论文同时解析了其作用机制。", link: "https://doi.org/10.1002/ffj.70123",
      title_en: "Paper on clove and cinnamon oils against dental caries published online in Flavour and Fragrance Journal", text_en: "Combined clove and cinnamon oils showed a synergistic antibacterial effect against Streptococcus mutans; the paper also examines the mechanism." },
    { date: "2026", title: "太空蓝薰衣草与平阴玫瑰精油的网络药理学研究发表于 Computers in Biology and Medicine", text: "分析单方与复方精油在神经退行性疾病和精神疾病中的 GPCR 与非 GPCR 作用机制，与实验室“芳香与情绪”方向相关。", link: "",
      title_en: "Network pharmacology study of Taikong Blue lavender and Pingyin rose oils published in Computers in Biology and Medicine", text_en: "The study analyses GPCR and non-GPCR mechanisms of single and blended oils in neurodegenerative and psychiatric disorders, related to the lab’s work on aroma and mood." },
    { date: "2026", title: "平阴玫瑰精油抑制角质形成细胞炎症的研究发表于 International Journal of Molecular Sciences", text: "在 LPS 诱导的 HaCaT 细胞中结合体外实验与计算模拟，评价平阴玫瑰精油的抗炎作用。", link: "",
      title_en: "Study of Pingyin rose oil in inflamed keratinocytes published in International Journal of Molecular Sciences", text_en: "In vitro experiments and computer modelling were combined to evaluate the anti-inflammatory effect of Pingyin rose oil in LPS-treated HaCaT cells." },
    { date: "2026", title: "薰衣草精油活性成分与药理作用综述发表于 International Journal of Molecular Sciences", text: "系统梳理薰衣草精油的活性成分、分子机制与研究前景。", link: "",
      title_en: "Review of the bioactive constituents and pharmacology of lavender oil published in International Journal of Molecular Sciences", text_en: "The review covers the active constituents of lavender oil, their molecular mechanisms and directions for future research." },
    { date: "2025-01", title: "团队教师郝帅晋升为教授、博士生导师", text: "郝帅老师从事食源性功能因子与营养代谢研究，与实验室合作发表了多篇薰衣草精油相关论文。", link: "",
      title_en: "Shuai Hao promoted to Professor and doctoral supervisor", text_en: "Shuai Hao works on food-derived functional factors and nutritional metabolism and has co-authored several papers on lavender oil with the lab." }
  ],
  papers: [
    { year: 2008, authors: "曹剑波, 秦利鸿, 吴华, 陈龙清", title: "悬铃木成熟球果及果毛的形态学观察", title_en: "Morphological observation of mature infructescences and fruit hairs of Platanus", authors_en: "Cao J B, Qin L H, Wu H, Chen L Q", journal_en: "Journal of Huazhong Agricultural University", journal: "华中农业大学学报", rest: ", 2008, 27(2): 313-316", rank: "北核+CSCD" },
    { year: 2008, authors: "Xiao J S, Liu L, Wu H, Xie B J, Yang E N, Sun Z D", title: "Rapid Preparation of Procyanidins B2 and C1 from Granny Smith Apples by Using Low Pressure Column Chromatography and Identification of Their Oligomeric Procyanidins", journal: "Journal of Agricultural and Food Chemistry", rest: ", 2008, 56: 2096-2101", rank: "新锐1区Top", top: true, doi: "10.1021/jf072679x" },
    { year: 2009, authors: "Wu H, Chen P T, Yuan L P, Chen L Q", title: "An Efficient Method for Surface Sterilization and Sowing Fern Spores In Vitro Culture", journal: "American Fern Journal", rest: ", 2009, 99(3): 226-230", rank: "新锐4区", doi: "10.1640/0002-8444-99.3.226" },
    { year: 2010, authors: "Wu H, Liu X Q, Ji H, Chen L Q", title: "Effects of Light, Macronutrients, and Sucrose on Germination and Development of Endangered Fern Adiantum reniforme var. sinense", journal: "Scientia Horticulturae", rest: ", 2010, 125(3): 417-421", rank: "新锐2区Top", doi: "10.1016/j.scienta.2010.03.004" },
    { year: 2010, authors: "吴华, 袁丽萍, 陈娉婷, 王洋, 陈龙清", title: "扇叶铁线蕨孢子无菌繁殖技术研究", title_en: "Studies on In Vitro Culture of Adiantum flabellulatum from Spores", authors_en: "Wu H, Yuan L P, Chen P T, Wang Y, Chen L Q", journal_en: "Acta Horticulturae Sinica", journal: "园艺学报", rest: ", 2010, 37(3): 457-464", rank: "北核+CSCD", link: "https://www.ahs.ac.cn/CN/Y2010/V37/I3/457" },
    { year: 2011, authors: "吴华, 陈娉婷, 袁玲, 徐永荣, 陈龙清", title: "蕨类植物石蜡切片制作技术探讨", title_en: "Paraffin sectioning techniques for ferns", authors_en: "Wu H, Chen P T, Yuan L, Xu Y R, Chen L Q", journal_en: "Hubei Agricultural Sciences", journal: "湖北农业科学", rest: ", 2011, 50(18): 3767-3770", rank: "科技核心" },
    { year: 2011, authors: "肖俊松, 吴华, 张亚歌", title: "鹰嘴豆萌发过程中营养成分和抗营养因子的变化规律", title_en: "Changes in Nutritional Composition and Antinutritional Factors during the Germination Process of Chickpea (Cicer arietinum L.)", authors_en: "Xiao J S, Wu H, Zhang Y G", journal_en: "Food Science", journal: "食品科学", rest: ", 2011, 32: 134-138", rank: "北核+CSCD", link: "https://www.spkx.net.cn/CN/Y2011/V32/I23/134" },
    { year: 2012, authors: "Du K, Xu L, Wu H, Tu B, Zheng B", title: "Ecophysiological and morphological adaption to soil flooding of two poplar clones differing flood-tolerance", journal: "Flora", rest: ", 2012, 207: 96-106", rank: "新锐3区", doi: "10.1016/j.flora.2011.11.002" },
    { year: 2012, authors: "季华, 吴伟剑, 吴华, 陈龙清", title: "大花蕙兰原球茎的诱导、增殖及植株再生研究", title_en: "Induction and proliferation of protocorm-like bodies and plant regeneration in Cymbidium hybrids", authors_en: "Ji H, Wu W J, Wu H, Chen L Q", journal_en: "Hubei Agricultural Sciences", journal: "湖北农业科学", rest: ", 2012, (15): 3369-3371", rank: "科技核心" },
    { year: 2012, authors: "Xiao J S, Xie B J, Cao Y P, Wu H, Xiao D", title: "Characterization of Oligomeric Procyanidins and Identification of Quercetin Glucuronide from Lotus (Nelumbo nucifera Gaertn.) Seedpod", journal: "Journal of Agricultural and Food Chemistry", rest: ", 2012, 60: 2825-2829", rank: "新锐1区Top", top: true, doi: "10.1021/jf205331e" },
    { year: 2012, authors: "熊敏, 周明芹, 向林, 吴华, 陈龙清", title: "蜡梅花挥发油成分的GC-MS分析", title_en: "GC-MS analysis of the volatile oil of Chimonanthus praecox flowers", authors_en: "Xiong M, Zhou M Q, Xiang L, Wu H, Chen L Q", journal_en: "Journal of Huazhong Agricultural University", journal: "华中农业大学学报", rest: ", 2012, (2): 182-186", rank: "北核+CSCD" },
    { year: 2013, authors: "Cao J, Song Y, Wu H, Qin L, Hu L, Hao R", title: "Ultrastructural Studies on the Natural Leaf Senescence of Cinnamomum Camphora", journal: "Scanning", rest: ", 2013, 35: 336-343", rank: "新锐未收录", doi: "10.1002/sca.21065" },
    { year: 2015, authors: "王红波, 吴华, 刘琴, 潘磊, 郭瑞, 胡志辉, 陈禅友", title: "微生物发酵生产高品质番茄红素的研究进展", title_en: "Research Progress on Microbial Fermentation Production of High-Quality Lycopene", authors_en: "Wang H B, Wu H, Liu Q, Pan L, Guo R, Hu Z H, Chen C Y", journal_en: "China Brewing", journal: "中国酿造", rest: ", 2015", rank: "北大核心", doi: "10.11882/j.issn.0254-5071.2015.05.002" },
    { year: 2015, authors: "Li J, Yu C, Wu H, Luo Z, Ouyang B, Cui L, Zhang J, Ye Z", title: "Knockdown of a JmjC domain-containing gene JMJ524 confers altered gibberellin responses by transcriptional regulation of GRAS protein lacking the DELLA domain genes in tomato", journal: "Journal of Experimental Botany", rest: ", 2015, 66(5): 1413-1426", rank: "新锐1区Top", top: true, doi: "10.1093/jxb/eru493" },
    { year: 2018, authors: "高志鹏, 吴华, 耿欣, 宋靖仪, 张凯奇, 肖俊松", title: "肠道黏液层降解菌Akkermansia muciniphila和肠道屏障功能关系研究进展", title_en: "Recent Advances in the Relationship between Akkermansia muciniphila and Intestinal Barrier Function", authors_en: "Gao Z P, Wu H, Geng X, Song J Y, Zhang K Q, Xiao J S", journal_en: "Food Science", journal: "食品科学", rest: ", 2018, 39(19): 296-302", rank: "北核+CSCD", doi: "10.7506/spkx1002-6630-201819045" },
    { year: 2018, authors: "耿欣, 高志鹏, 张凯奇, 宋靖仪, 许梦月, 张建园, 肖俊松, 吴华", title: "茶树叶精油成分和功能研究进展", title_en: "Recent Progress in Research on Components and Functional Properties of Tea Tree Oil", authors_en: "Geng X, Gao Z P, Zhang K Q, Song J Y, Xu M Y, Zhang J Y, Xiao J S, Wu H", journal_en: "Food Science", journal: "食品科学", rest: ", 2018, 39(21): 299-307", rank: "北核+CSCD", doi: "10.7506/spkx1002-6630-201821045" },
    { year: 2018, authors: "Wu H, Luo T, Li Y, Gao Z, Zhang K, Song J, Xiao J, Cao Y", title: "Granny Smith apple procyanidin extract upregulates tight junction protein expression and modulates oxidative stress and inflammation in lipopolysaccharide-induced Caco-2 cells", journal: "Food & Function", rest: ", 2018, 9: 3321-3329", rank: "新锐1区Top", top: true, doi: "10.1039/c8fo00525g" },
    { year: 2019, authors: "Hossen I, Wu H, Luo T, et al.", title: "Phytochemicals and inflammatory bowel disease: a review", journal: "Critical Reviews in Food Science and Nutrition", rest: ", 2019, 60(11): 1-25", rank: "新锐1区Top", top: true, doi: "10.1080/10408398.2019.1570913" },
    { year: 2020, authors: "Gao Z, Wu H, Zhang K, Hossen I, Wang J, Wang C, Xu D, Xiao J, Cao Y", title: "Protective effects of grape seed procyanidin extract on intestinal barrier dysfunction induced by a long-term high-fat diet", journal: "Journal of Functional Foods", rest: ", 2020, 64: 103363", rank: "新锐2区Top", doi: "10.1016/j.jff.2019.103663" },
    { year: 2020, authors: "吕雯雯, 王建林, 肖俊松, 方烁, 高志鹏, 吴华", title: "水分散型迷迭香抗氧化剂的制备及其在猪肉糜中的抗氧化效果的评价", title_en: "Preparation of a water-dispersible rosemary antioxidant and evaluation of its antioxidant effect in minced pork", authors_en: "Lv W W, Wang J L, Xiao J S, Fang S, Gao Z P, Wu H", journal_en: "Science and Technology of Food Industry", journal: "食品工业科技", rest: ", 2020, 41(4): 234", rank: "北大核心", doi: "10.13386/j.issn1002-0306.2020.04.040" },
    { year: 2021, authors: "Raka R N, Wu H, Xiao J, Hossen I, Cao Y, Huang M, Jin J", title: "Human ectopic olfactory receptors and their food originated ligands: a review", journal: "Critical Reviews in Food Science and Nutrition", rest: ", 2021, 62(20): 5424-5443", rank: "新锐1区Top", top: true, doi: "10.1080/10408398.2021.1885007" },
    { year: 2021, authors: "Hossen I, Wu H, Mehmood A, et al.", title: "Glochidion ellipticum Wight extracts ameliorate dextran sulfate sodium-induced colitis in mice by modulating NF-κB signalling pathway", journal: "Journal of Pharmacy and Pharmacology", rest: ", 2021, 73(3): 410-423", rank: "新锐3区", doi: "10.1093/jpp/rgaa044" },
    { year: 2021, authors: "吕雯雯, 王文庆, 吴华, 王春岭, 陈晓迪, 许敏, 肖俊松", title: "脂溶性迷迭香抗氧化剂对油脂的抗氧化作用和生鲜猪肉的保鲜效果", title_en: "Antioxidant effect of an oil-soluble rosemary antioxidant on fats and oils, and its preservative effect on fresh pork", authors_en: "Lv W W, Wang W Q, Wu H, Wang C L, Chen X D, Xu M, Xiao J S", journal_en: "China Oils and Fats", journal: "中国油脂", rest: ", 2021, 46(3): 142-148", rank: "北核+CSCD" },
    { year: 2022, authors: "丁芷倩, 许敏, 吴华, Raka R N, 魏梦雅, 王开阳, 肖俊松", title: "4种迷迭香化合物对脂多糖诱导的RAW264.7细胞氧化应激和炎症的抑制作用", title_en: "Inhibitory Effect of Four Bioactive Compounds from Rosemary on Lipopolysaccharide (LPS)-Induced Oxidative Stress and Inflammation in RAW264.7 Cells", authors_en: "Ding Z Q, Xu M, Wu H, Raka R N, Wei M Y, Wang K Y, Xiao J S", journal_en: "Food Science", journal: "食品科学", rest: ", 2022, 43(23): 125-133", rank: "北核+CSCD", doi: "10.7506/spkx1002-6630-20211229-325" },
    { year: 2022, authors: "Yuan Y, Geng X, Wu H, Kumar R, Wang J, Xiao J, Tian H", title: "Chemical composition, antimicrobial activities, and microencapsulation by complex coacervation of tea tree essential oils", journal: "Journal of Food Processing and Preservation", rest: ", 2022, 46(7): e16585", rank: "新锐3区", doi: "10.1111/jfpp.16585" },
    { year: 2022, authors: "Xiang J, Raka R N, Zhang L, Xiao J, Wu H, Ding Z", title: "Inhibition of Three Diabetes-Related Enzymes by Procyanidins from Lotus (Nelumbo nucifera Gaertn.) Seedpods", journal: "Plant Foods for Human Nutrition", rest: ", 2022, 77(3): 390-398", rank: "新锐2区", doi: "10.1007/s11130-022-00987-y" },
    { year: 2022, authors: "Li X, Gao J, Song J, et al., Wu H, Diao X, Chen P, Wang X, Han Y", title: "Multi-omics analyses of 398 foxtail millet accessions reveal genomic regions associated with domestication, metabolite traits, and anti-inflammatory effects", journal: "Molecular Plant", rest: ", 2022, 15(8): 1261-1277", rank: "新锐1区Top", top: true, doi: "10.1016/j.molp.2022.07.003" },
    { year: 2022, authors: "Raka R N, Ding Z, Yuan Y, Qiao L, Park S, Xiao J, Wu H", title: "Pingyin rose essential oil alleviates LPS-induced inflammation in RAW 264.7 cells via the NF-κB pathway: an integrated in vitro and network pharmacology analysis", journal: "BMC Complementary Medicine and Therapies", rest: ", 2022, 22: 188", rank: "新锐3区", doi: "10.1186/s12906-022-03748-1" },
    { year: 2022, authors: "Wei M, Liu F, Raka R N, Xiang J, Xiao J, Han T, Guo F, Yang S, Wu H", title: "In vitro and in silico analysis of 'Taikong blue' lavender essential oil in LPS-induced HaCaT cells and RAW264.7 murine macrophages", journal: "BMC Complementary Medicine and Therapies", rest: ", 2022, 22(1): 294", rank: "新锐3区", doi: "10.1186/s12906-022-03800-0" },
    { year: 2023, authors: "张洛铖, 向婕, 肖俊松, 丁芷倩, 吴华", title: "莲原花青素对链脲佐菌素诱导的糖尿病模型Wistar大鼠的降血糖作用", title_en: "Hypoglycemic Effect of Lotus Seedpod Procyanidin on Diabetic Wistar Rats Induced by Streptozotocin", authors_en: "Zhang L C, Xiang J, Xiao J S, Ding Z Q, Wu H", journal_en: "Food Science", journal: "食品科学", rest: ", 2023, 44(9): 88-95", rank: "北核+CSCD", doi: "10.7506/spkx1002-6630-20220419-237" },
    { year: 2023, authors: "吕雯雯, 吴华, 肖俊松, 曹雁平, 雷胜明", title: "平阴玫瑰花色苷的鉴定及对LPS/AGEs/4-HNE诱导炎症的抑制", title_en: "Identification of anthocyanins from Pingyin rose and their inhibition of LPS-, AGE- and 4-HNE-induced inflammation", authors_en: "Lv W W, Wu H, Xiao J S, Cao Y P, Lei S M", journal_en: "Journal of Chinese Institute of Food Science and Technology", journal: "中国食品学报", rest: ", 2023, 23(12): 37-50", doi: "10.16429/j.1009-7848.2023.12.005", rank: "北核+CSCD" },
    { year: 2023, authors: "Ding Z, Lin M, Song X, Wu H, Xiao J", title: "Quantitative Modeling of the Degradation of Pesticide Residues in Wheat Flour Supply Chain", journal: "Foods", rest: ", 2023, 12(4): 788", rank: "新锐2区Top", doi: "10.3390/foods12040788" },
    { year: 2023, authors: "Raka R N, Xiao J, Wu H, Lv W, Ding Z, Cao Y, Li X, Sun J, Luan K", title: "Pingyin Rose Essential Oil Restores Intestinal Barrier Integrity in DSS-induced Mice Colitis Model", journal: "Food Research International", rest: ", 2023, 164: 112362", rank: "新锐1区Top", top: true, doi: "10.1016/j.foodres.2022.112362" },
    { year: 2023, authors: "Yuan Y, Sun J, Song Y, Raka R N, Xiang J, Wu H, Xiao J, Jin J, Hui X", title: "Antibacterial activity of oregano essential oils against Streptococcus mutans in vitro and analysis of active components", journal: "BMC Complementary Medicine and Therapies", rest: ", 2023, 23(1): 63", rank: "新锐3区", doi: "10.1186/s12906-023-03890-4" },
    { year: 2023, authors: "Yuan Y, Tian H, Huang R, Liu H, Wu H, Guo G, Xiao J", title: "Fabrication and Characterization of Natural Polyphenol and ZnO Nanoparticles Loaded Protein-based Biopolymer Multifunction Electrospun Nanofiber Films, and Application in Fruit Preservation", journal: "Food Chemistry", rest: ", 2023", rank: "新锐1区Top", top: true, doi: "10.1016/j.foodchem.2023.135851" },
    { year: 2024, authors: "Zhou S, Liu Z, Jin Y, Huang Y, Fang Y, Wu H", title: "Poly (lactic acid) electrospun nanofiber membranes: Advanced characterization for biomedical applications with drug loading performance studies", journal: "International Journal of Biological Macromolecules", rest: ", 2024", rank: "新锐2区Top", doi: "10.1016/j.ijbiomac.2024.136188" },
    { year: 2024, authors: "Zhang L, Jiao X, Xiang J, Zhao S, Wang J, Xiao J, Wu H", title: "Predicting the Pro-Inflammatory Effects of Oxidized Methyl Oleate Based on the Volatile Compounds", journal: "Journal of Oleo Science", rest: ", 2024", rank: "新锐3区", doi: "10.5650/jos.ess24013" },
    { year: 2024, authors: "王倩, 刘菲, 杨素珍, 郭凤娇, 哈米提江·阿力木江, 吴华, 魏梦雅", title: "薰衣草精油的精制分离与抗炎活性研究", title_en: "Refining and fractionation of lavender essential oil and its anti-inflammatory activity", authors_en: "Wang Q, Liu F, Yang S Z, Guo F J, Hamitijiang Alimujiang, Wu H, Wei M Y", journal_en: "China Food Additives", journal: "中国食品添加剂", rest: ", 2024, 35(10)", rank: "北大核心", doi: "10.19804/j.issn1006-2513.2024.10.013" },
    { year: 2025, authors: "Zhao S, Xiang J, Abedin M, Wang J, Zhang Z, Zhang Z, Wu H, Xiao J", title: "Characterization and Anti-Inflammatory Effects of Akkermansia muciniphila-Derived Extracellular Vesicles", journal: "Microorganisms", rest: ", 2025, 13(2): 464", rank: "新锐2区", doi: "10.3390/microorganisms13020464" },
    { year: 2025, authors: "Zhang Z, Zhang L, Jiao X, Zhao S, Wu H, Xiao J", title: "Using Volatile Oxidation Products to Predict the Inflammatory Capacity of Oxidized Methyl Linoleate", journal: "Foods", rest: ", 2025, 14(24): 4231", rank: "新锐2区Top", doi: "10.3390/foods14244231" },
    { year: 2025, authors: "Wang H, Zhang Y, Han Y, Hou J, Zuo Y, Li Y, Wu H", title: "The Physicochemical, Sensory, and Functional Properties of Yogurt Containing Millet and Milk", journal: "Foods", rest: ", 2025, 14(20): 3491", rank: "新锐2区Top", doi: "10.3390/foods14203491" },
    { year: 2025, authors: "Chen W, Zhang F, Hao J, Li X, Lv W, Zou K, Wu H, Xiao J, Wang Y, Xu D", title: "Improving Mineral Bioaccessibility and Balancing Physical Stability in Soymilk Through Bioprocessing", journal: "Food Chemistry", rest: ", 2025, 485: 144511", rank: "新锐1区Top", top: true, doi: "10.1016/j.foodchem.2025.144511" },
    { year: 2025, authors: "宋靖仪, 张莹予, 刘钰, 朱宇晗, 苏彦瑜, 吴华, 肖俊松, 黄明泉", title: "谷子(小米)中的酚类物质：组成、生物活性及在加工过程中的变化", title_en: "Phenolic compounds in foxtail millet: composition, bioactivity and changes during processing", authors_en: "Song J Y, Zhang Y Y, Liu Y, Zhu Y H, Su Y Y, Wu H, Xiao J S, Huang M Q", journal_en: "Journal of Shanxi Agricultural University (Natural Science Edition)", journal: "山西农业大学学报(自然科学版)", rest: ", 2025", rank: "北大核心", doi: "10.13842/j.cnki.issn1671-8151.202409023" },
    { year: 2025, authors: "Yuan Y, Hui X, Liu Z, Sun J, Raka R N, Xiao J, Zhang Z, Wu H", title: "Investigation of Differential Multi-Mode Antibacterial Mechanisms of Essential Oils of Satureja montana L. and Leptospermum scoparium J.R.Forst. & G.Forst. Against Porphyromonas gingivalis", journal: "BMC Complementary Medicine and Therapies", rest: ", 2025, 25(1): 283", rank: "新锐3区", doi: "10.1186/s12906-025-05007-5" },
    { year: 2025, authors: "Zhou S, Liu Z, Jin Y, Huang Y, Tian H, Wu H", title: "Electrospinning a Highly Antibacterial Polylactic Acid/fibroin Nanofiber Membrane for Wound Dressings", journal: "International Journal of Biological Macromolecules", rest: ", 2025", rank: "新锐2区Top", doi: "10.1016/j.ijbiomac.2025.143230" },
    { year: 2025, authors: "Tie R, Zhou S, Liu Z, Huang Y, Wang E, Jin Y, Tian H, Wu H, Weng Y", title: "Electrospinning Polylactic Acid-Based Antibacterial Membranes for Wound Dressings: Synergistic Influence of Salicylic Acid and ZnO", journal: "Fibers and Polymers", rest: ", 2025", rank: "新锐4区", doi: "10.1007/s12221-025-01170-1" },
    { year: 2025, authors: "梁前艳, 陈龙清, 吴笛, 朱豪飞, 吴华", title: "荷叶铁线蕨离体培养有性繁殖技术研究", title_en: "Research on In Vitro Culture and Sexual Reproduction Techniques of Adiantum nelumboides", authors_en: "Liang Q Y, Chen L Q, Wu D, Zhu H F, Wu H", journal_en: "Plant Science Journal", journal: "植物科学学报", rest: ", 2025, 43(4): 550-560", rank: "北核+CSCD", doi: "10.11913/PSJ.2095-0837.24213" },
    { year: 2026, authors: "Liu Y, Wang J, Ma N, Guo G, Kumar R, Wu H, Tian H, Jha P", title: "Development of Bio-Based Edible Films for Meat Preservation: A Study on the Application of Carvacrol Microcapsules Combined With Hyaluronic Acid and Gelatin", journal: "Journal of Food Processing and Preservation", rest: ", 2026, 50(1)", rank: "新锐3区", doi: "10.1155/jfpp/3038234" },
    { year: 2026, authors: "Liu F, Zhang Y, Abedin M, Song J, Yang S, Lou H, Dou X, Xiao J, Wu H", title: "Unveiling the Therapeutic Potential of 'Taikong Blue' Lavender Essential Oil and Its Key Compounds in Skin Problems via Network Pharmacology and In Vitro Validation", journal: "Journal of Cosmetic Dermatology", rest: ", 2026, 25(2)", rank: "新锐4区", doi: "10.1111/jocd.70640" },
    { year: 2026, authors: "Song J, Raka R N, Zhang Z, Xiao J, Huang M, Wu H", title: "Anti-Inflammatory Effects of Pingyin Rose Essential Oil in LPS-Induced HaCaT Cells: An in Vitro and in Silico Study", journal: "International Journal of Molecular Sciences", rest: ", 2026, 27(7): 3174", rank: "新锐3区", doi: "10.3390/ijms27073174" },
    { year: 2026, authors: "Wang J, Zhang Z, Wu H, Xiao J", title: "Modification of Bovine Serum Albumin by DHA Oxidation Products and Its Impact on Protein Structure", journal: "Journal of Food Science and Biotechnology", rest: ", 2026", rank: "" },
    { year: 2026, authors: "Zhao Q, Song J, Li X, Zhang Z, Xiao J, Wu H, Huang M", title: "The Hidden Metabolites in Glutinous Rice Huangjiu and Their Antioxidant Potential", journal: "Foods", rest: ", 2026, 15(8): 1386", rank: "新锐2区Top", doi: "10.3390/foods15081386" },
    { year: 2026, authors: "Liu F, Li Y, Wang Q, Liu Y, Li G, Song J, Liu L, Wang J, Yang S, Xiao J, Hao S, Wu H", title: "Lavender essential oil coordinates epidermal GABA shunt and nucleotide turnover to rescue cortisol-induced stress damage", journal: "Scientific Reports", rest: ", 2026", doi: "10.1038/s41598-026-71069-1", rank: "新锐3区" },
    { year: 2026, authors: "Zhang Y, Park S Y, Yuan Y, Zhang Z, Zhao Q, Xiao J, Wu H", title: "Formulation Strategy of Cymbopogon spp. Essential Oils to Reduce Irritation of Cinnamomum Burmani Essential Oil While Preserving Anti-Streptococcus mutans Activity", journal: "Flavour and Fragrance Journal", rest: ", 2026, 41(5)", rank: "新锐3区", doi: "10.1002/ffj.70067" },
    { year: 2026, authors: "Chen K, Liu Y, Nie J, Wang G, Xiao J, Wu H", title: "Bioactive Constituents and Pharmacological Properties of Lavender Essential Oil: Molecular Mechanisms, Current Evidence, and Future Perspectives", journal: "International Journal of Molecular Sciences", rest: ", 2026, 27(15): 6931", rank: "新锐3区", doi: "10.3390/ijms27156931" },
    { year: 2026, authors: "Yuan L, Sun J, Park S Y, Zhang Z, Xiao J, Jin J, Wu H", title: "Synergistic Antibacterial Activity and Mechanistic Insights of Clove (Syzygium aromaticum) Combined With Cinnamon (Cinnamomum spp.) Essential Oils Against Streptococcus mutans In Vitro", journal: "Flavour and Fragrance Journal", rest: ", 2026", doi: "10.1002/ffj.70123", rank: "新锐3区" },
    { year: 2026, authors: "Liu Y, Liu F, Wang Q, Hou H, Xiao J, Hao S, Wang J, Yang S, Wu H", title: "'Taikong Blue' Lavender Essential Oil Attenuates Benzo[a]Pyrene-Induced Oxidative and Inflammatory Injury in HaCaT Cells Through IL-6- and Mitochondrial Complex I-Associated Regulation", journal: "Flavour and Fragrance Journal", rest: ", 2026", rank: "新锐3区", doi: "10.1002/ffj.70164" },
    { year: 2026, authors: "Raka R N, Zhang Z, Xiao J, Wu H", title: "Integrative network pharmacology delineates dual GPCR and non-GPCR mechanisms of blended and individual Taikong Blue lavender and Pingyin rose essential oils in neurodegenerative and psychiatric disorders", journal: "Computers in Biology and Medicine", rest: ", 2026, 193: 111681", rank: "新锐未收录", doi: "10.1016/j.compbiomed.2026.111681" },
    { year: 2026, authors: "Gou Y, Wu H, Wu X, Dong G, Li H, Yuan H, Li L", title: "Ceramide Metabolic Pathways and Their Regulation in Adolescent Acne Vulgaris", journal: "International Journal of Molecular Sciences", rest: ", 2026, 27(19): 8737", rank: "新锐3区", doi: "10.3390/ijms27198737" },
    { year: 2026, authors: "吴华, 侯惠芳, 梁前艳, 陈龙清, 吴笛, 朱豪飞, 吴锦华", title: "植物生长调节剂对荷叶铁线蕨不同器官离体繁育的影响", title_en: "Effects of plant growth regulators on in vitro propagation from different organs of Adiantum nelumboides", authors_en: "Wu H, Hou H F, Liang Q Y, Chen L Q, Wu D, Zhu H F, Wu J H", journal_en: "Plant Science Journal", journal: "植物科学学报", rest: ", 2026", rank: "北核+CSCD", doi: "10.11913/PSJ.2095-0837.25094" }
  ],
  patents: [],
  projects: [],
  /* 资源与平台：model 填仪器品牌型号；img 可放照片（photos/xxx.jpg），没有照片时显示图标 */
  facilities: [
    { group: "精油提取与成分分析", icon: "still", name: "水蒸气蒸馏提取装置", model: "型号待补充", text: "从芳香植物中提取精油，比较不同原料与工艺的得率和品质。",
      group_en: "Essential-oil extraction", name_en: "Steam distillation apparatus", model_en: "Model to be added", text_en: "Extraction of essential oils from aromatic plants, and comparison of yield and quality across raw materials and processes." },
    { group: "精油提取与成分分析", icon: "gcms", name: "气相色谱-质谱联用仪（GC-MS）", model: "型号待补充", text: "精油成分的定性定量分析，建立单方与复方精油的成分指纹。",
      group_en: "Essential-oil extraction", name_en: "Gas chromatography–mass spectrometry (GC-MS)", model_en: "Model to be added", text_en: "Qualitative and quantitative analysis of essential-oil components and composition profiles of single oils and blends." },
    { group: "精油提取与成分分析", icon: "flask", name: "旋转蒸发仪与微囊化设备", model: "型号待补充", text: "样品浓缩，以及精油的复凝聚微囊化与包埋研究。",
      group_en: "Essential-oil extraction", name_en: "Rotary evaporator and microencapsulation equipment", model_en: "Model to be added", text_en: "Sample concentration, and complex coacervation and encapsulation of essential oils." },
    { group: "细胞与分子生物学", icon: "cell", name: "细胞培养平台", model: "CO₂ 培养箱 · 生物安全柜", text: "HaCaT 角质形成细胞、RAW264.7 巨噬细胞等模型的培养，用于屏障保护与抗炎评价。",
      group_en: "Cell and molecular biology", name_en: "Cell culture facility", model_en: "CO₂ incubators · biosafety cabinets", text_en: "Culture of HaCaT keratinocytes, RAW264.7 macrophages and other models for barrier-protection and anti-inflammatory studies." },
    { group: "细胞与分子生物学", icon: "plate", name: "多功能酶标仪", model: "型号待补充", text: "细胞活力、氧化应激与炎症因子等指标的检测。",
      group_en: "Cell and molecular biology", name_en: "Multimode microplate reader", model_en: "Model to be added", text_en: "Cell viability, oxidative stress and inflammatory markers." },
    { group: "细胞与分子生物学", icon: "dna", name: "实时荧光定量 PCR 仪", model: "型号待补充", text: "炎症通路、紧密连接蛋白等相关基因的表达分析。",
      group_en: "Cell and molecular biology", name_en: "Real-time quantitative PCR system", model_en: "Model to be added", text_en: "Expression of genes related to inflammatory pathways and tight-junction proteins." },
    { group: "细胞与分子生物学", icon: "micro", name: "荧光倒置显微镜", model: "型号待补充", text: "细胞形态观察与免疫荧光成像。",
      group_en: "Cell and molecular biology", name_en: "Inverted fluorescence microscope", model_en: "Model to be added", text_en: "Cell morphology and immunofluorescence imaging." },
    { group: "感官与情绪评价", icon: "eeg", name: "多导脑电记录系统（EEG）", model: "型号待补充", text: "记录嗅闻芳香物质时的脑电信号，作为情绪评价的客观指标。",
      group_en: "Sensory and mood evaluation", name_en: "Multichannel EEG recording system", model_en: "Model to be added", text_en: "Recording brain activity during odour exposure as an objective measure for mood evaluation." },
    { group: "感官与情绪评价", icon: "nose", name: "嗅觉感官评价室", model: "", text: "开展香气描述、情绪量表与主观评价，与脑电数据对照分析。",
      group_en: "Sensory and mood evaluation", name_en: "Sensory evaluation room", model_en: "", text_en: "Odour description, mood questionnaires and subjective evaluation, analysed alongside EEG data." },
    { group: "计算资源", icon: "server", name: "高性能计算工作站", model: "GPU 计算节点", text: "分子对接、分子动力学模拟、网络药理学分析与机器学习建模。",
      group_en: "Computing", name_en: "High-performance computing workstations", model_en: "GPU nodes", text_en: "Molecular docking, molecular dynamics, network pharmacology and machine-learning models." },
    { group: "计算资源", icon: "db", name: "精油组分数据库", model: "建设中", text: "汇总精油及单体成分的化学组成、香气描述与生物活性数据，服务于智能调香。",
      group_en: "Computing", name_en: "Essential-oil composition database", model_en: "In development", text_en: "Composition, odour descriptors and bioactivity data for essential oils and their constituents, used for data-driven fragrance design." }
  ],
  /* 在读学生：先按编号占位，收集信息后把 name 改成姓名，填上 role（博士研究生 / 硕士研究生 / 本科生）、year、topic 即可；多余的行直接删掉 */
  members: [
    { no: "01", name: "学生 01", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "02", name: "学生 02", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "03", name: "学生 03", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "04", name: "学生 04", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "05", name: "学生 05", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "06", name: "学生 06", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "07", name: "学生 07", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "08", name: "学生 08", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "09", name: "学生 09", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "10", name: "学生 10", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "11", name: "学生 11", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "12", name: "学生 12", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "13", name: "学生 13", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "14", name: "学生 14", role: "", year: "", topic: "信息待补充", photo: "" },
    { no: "15", name: "学生 15", role: "", year: "", topic: "信息待补充", photo: "" }
  ],
  /* 往届学生：同上，填 name、degree（博士 / 硕士 / 学士）、year（如 2023 届）、topic、now（毕业去向） */
  alumni: [
    { no: "01", name: "往届 01", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "02", name: "往届 02", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "03", name: "往届 03", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "04", name: "往届 04", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "05", name: "往届 05", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "06", name: "往届 06", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "07", name: "往届 07", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "08", name: "往届 08", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "09", name: "往届 09", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "10", name: "往届 10", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "11", name: "往届 11", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "12", name: "往届 12", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "13", name: "往届 13", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "14", name: "往届 14", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "15", name: "往届 15", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "16", name: "往届 16", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "17", name: "往届 17", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "18", name: "往届 18", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "19", name: "往届 19", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "20", name: "往届 20", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "21", name: "往届 21", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "22", name: "往届 22", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "23", name: "往届 23", degree: "", year: "", topic: "信息待补充", now: "" },
    { no: "24", name: "往届 24", degree: "", year: "", topic: "信息待补充", now: "" }
  ],
  photos: [],
  pi: { photo: "assets/img/wuhua.png", email: "wuhua@btbu.edu.cn", office: "北京市房山区 北京工商大学轻工大楼 A309", office_en: "Room A309, Light Industry Building, Liangxiang Campus, BTBU", homepage: "" },
  highlight: /吴华|Wu,?\s?H(ua)?\b/g
};
