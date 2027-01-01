import type { TranslationDict } from "./types";

/**
 * Basa Jawa — informal ngoko with a Gen-Z twist. Loose and funny, not literal.
 * Mixes in casual Indonesian/English slang the way people actually text.
 */
export const jv: TranslationDict = {
  strings: {
    // App shell
    "app.title": "Dompet Sat-Set 💸",
    "app.tagline": "Ngawasi duit saben dina, minggu & sasi",
    "app.reports": "📊 Rapor",
    "app.settings": "⚙ Utak-atik",
    "app.rateTitle": "Status kurs — pencet kanggo refresh",
    "rate.pill.idle": "Kurs",
    "rate.pill.loading": "Ngenteni…",
    "rate.pill.live": "Kurs live ✨",
    "rate.pill.cached": "Kurs kuno",
    "rate.pill.error": "Kurs ngambek",

    // Shared field labels / actions
    "field.amount": "Nominal",
    "field.currency": "Dhuwit",
    "field.category": "Kategori",
    "field.date": "Tanggal",
    "common.note": "Cathetan (sakarepmu)",
    "common.amountPlaceholder": "0.00",
    "common.add": "Gas Wae",
    "common.uncategorized": "Ora Cetha",
    "kind.expense": "Boncos",
    "kind.income": "Cuan",
    "noun.expense": "pengeluaran",
    "noun.income": "pemasukan",
    "unit.week": "minggu",
    "unit.month": "sasi",
    "unit.plural.day": "dina",
    "unit.plural.week": "minggu",
    "unit.plural.month": "sasi",

    // Period selector
    "period.day": "Dinan",
    "period.week": "Mingguan",
    "period.month": "Sasenan",
    "period.tablist": "Periode",
    "period.prev": "Periode sadurunge",
    "period.next": "Periode sabanjure",
    "period.today": "Dina Iki",

    // Summary cards
    "summary.net": ({ currency }) => `Sisa Dhuwit (${currency})`,
    "summary.income": "Duit Mlebu",
    "summary.expenses": "Duit Minggat",
    "summary.byCurrency": "Boncos saben dhuwit",
    "summary.txCount": ({ n }) => `${n} transaksi`,
    "summary.currencyCount": ({ n }) => `${n} dhuwit`,

    // Entry form
    "entryForm.addExpense": "Cathet Boncos",
    "entryForm.addIncome": "Cathet Cuan",
    "entryForm.editExpense": "Owahi Boncos",
    "entryForm.editIncome": "Owahi Cuan",
    "entryForm.quickAdd": "Tambah cepet",
    "entryForm.entryType": "Jinis cathetan",
    "entryForm.notePlaceholderIncome": "cth. gajian sasi iki 🤑",
    "entryForm.notePlaceholderExpense": "cth. jajan karo konco",
    "entryForm.saveChanges": "Simpen wae",
    "entryForm.cancel": "Wegah ah",

    // Entry list
    "list.transactions": ({ n }) => `Transaksi (${n})`,
    "list.filterAria": "Filter transaksi",
    "filter.all": "Kabeh",
    "filter.expense": "Boncos",
    "filter.income": "Cuan",
    "list.emptyAll": "Durung ana transaksi periode iki. Sabar sik.",
    "list.emptyExpense": "Durung boncos periode iki, mantul.",
    "list.emptyIncome": "Durung ana cuan periode iki. Sing sabar yo.",
    "list.viewAll": ({ n }) => `Deloki kabeh ${n} transaksi`,

    // Entry item actions
    "item.duplicate": ({ noun }) => `Duplikat ${noun}`,
    "item.edit": ({ noun }) => `Owahi ${noun}`,
    "item.delete": ({ noun }) => `Busak ${noun}`,

    // All-entries drawer
    "allEntries.title": "Kabeh Transaksi",
    "allEntries.close": "Tutup kabeh transaksi",
    "allEntries.filterType": "Filter saben jinis",
    "allEntries.searchPlaceholder": "Goleki cathetan, kategori, utawa tanggal…",
    "allEntries.searchAria": "Goleki transaksi",
    "allEntries.filterCategoryAria": "Filter saben kategori",
    "allEntries.allCategories": "Kabeh kategori",
    "allEntries.from": "Saka",
    "allEntries.to": "Tekan",
    "allEntries.clearDates": "Reset rentang tanggal",
    "allEntries.count": ({ n }) => `${n} transaksi`,
    "allEntries.empty": "Ora ana sing cocog karo filter iki.",

    // Category chart
    "chart.byCategory": "Saben Kategori",
    "chart.empty": "Durung ana boncos kanggo digrafiki.",
    "chart.spendingAria": "Pengeluaran saben kategori",
    "chart.total": "Total",

    // Day-type analytics
    "dayType.workdays": "Dina Kerja",
    "dayType.daysOff": "Dina Nganggur",
    "dayType.title": "Kapan Kowe Boncos",
    "dayType.subtitle": "Sakabehe · rata2 = saben dina kowe jajan",
    "dayType.empty":
      "Cathet pirang boncos dhisik, mengko ketok dina kerja vs dina nganggur.",
    "dayType.approx": "~kira2",
    "dayType.approxTitle":
      "Sawetara boncos tiba ing taun sing datane durung ana, dadi ana libur sing bisa keitung dina kerja",
    "dayType.approxTitleShort":
      "Sawetara boncos tiba ing taun sing datane durung ana",
    "dayType.perDay": ({ money }) => `${money}/dina`,
    "dayType.days": ({ n, pct }) => `${n} dina · ${pct}%`,
    "dayType.viewAll": "Deloki rinciane →",
    "dayType.detailsSubtitle": "Rincian sakabehe",
    "dayType.closeAria": "Tutup rincian",
    "dayType.viewAria": "Tampilan rincian",
    "view.byCategory": "Saben kategori",
    "view.byDayType": "Saben jinis dina",
    "dayType.emptyRecorded": "Durung ana boncos kecathet.",
    "dayType.work": ({ money }) => `Kerja ${money}`,
    "dayType.off": ({ money }) => `Nganggur ${money}`,
    "dayType.nothingHere": "Kothong blong ing kene.",

    // Trend chart
    "trend.title": "Tren Boncos",
    "trend.aria": ({ n, unit }) =>
      `Boncos ${n} ${unit} pungkasan, saben kategori`,

    // Month grades
    "grades.title": ({ month }) => `Rapor · ${month}`,
    "grades.spending": "Boncos",
    "grades.savings": "Nabung",
    "grades.vsAverage": "vs rata-rata boncos",
    "grades.vsBudget": "vs budget total",
    "grades.vsIncome": "vs pemasukan",
    "grades.spendingPending":
      "Durung ana sing bisa dibiji. Set budget Total ing ngisor, utawa cathet sesasi kebak dhisik.",
    "grades.savingsPending":
      "Durung ana pemasukan, dadi ora ana sing dibiji. Bener'na dhisik, bos.",
    "grades.ofBudget": ({ total, target, pct }) =>
      `${total} saka ${target} (${pct}%)`,
    "grades.ofAverage": ({ total, target, pct }) =>
      `${total} saka rata-rata ~${target}mu (${pct}%)`,
    "grades.averageNote":
      "Ora ana budget, dadi kowe dibiji saka rata-ratamu dhewe. Standare ya kowe.",
    "grades.kept": ({ net, income, pct }) =>
      `Isih ${net} saka ${income} sing kok oleh (${pct}%)`,

    // Grade tier labels (spending: lower is better)
    "grade.spending.S": "Meh ora jajan babar blas. Aja gemedhe. 🧎",
    "grade.spending.A": "Lumayan ketat. Baleni, aja kendho edan.",
    "grade.spending.B": "Ngono thok? 'Aman' kuwi dudu flex — perketet.",
    "grade.spending.C": "Amburadul, lan kowe ngerti parah tuku apa biange.",
    "grade.spending.D": "Bro. Iki masalah, lan masalahe ya kowe.",
    "grade.spending.F": "Kowe tekor parah. Stop belanja, tenanan.",
    // Grade tier labels (savings: higher is better)
    "grade.savings.S": "Numpuk kaya naga. Aja wani kendho. 🐉",
    "grade.savings.A": "Tenanan nabung?? Buktekna dudu hoki.",
    "grade.savings.B": "Bantal dana tipis. Ora bakal nyelametke kowe.",
    "grade.savings.C": "Impas kuwi mung kalah alon-alon.",
    "grade.savings.D": "Kowe ngentekke dhuwit sing ora kok duweni. Mandheg!",
    "grade.savings.F": "Tabunganmu kobong, kowe nyekel koreke. Mandhega. 🔥",

    // Budgets
    "budget.title": ({ month }) => `Budget · ${month}`,
    "budget.empty": "Durung set budget. Gawe siji ing ngisor kono.",
    "budget.overall": "Total",
    "budget.unknown": "Ora Cetha",
    "budget.removeAria": ({ name }) => `Busak budget ${name}`,
    "budget.over": ({ amount }) => `Kliwat ${amount}`,
    "budget.categoryAria": "Kategori budget",
    "budget.limitPlaceholder": ({ currency }) => `Watesan (${currency})`,
    "budget.set": "Set",

    // Recurring
    "recurring.title": "Transaksi Langganan",
    "recurring.empty": "Durung ana langganan. Gawe siji ing ngisor.",
    "recurring.paused": " · di-pause",
    "recurring.next": "sabanjure",
    "recurring.approxTitle":
      "Data libur taun iki durung ke-load, dadi tanggale bisa geser mengko.",
    "recurring.pause": "Pause",
    "recurring.resume": "Terus",
    "recurring.deleteAria": ({ name }) => `Busak langganan ${name}`,
    "recurring.typeAria": "Jinis langganan",
    "recurring.repeatsAria": "Mbaleni saben",
    "recurring.monthly": "Sasenan",
    "recurring.weekly": "Mingguan",
    "recurring.fallsOn": "Tiba ing",
    "recurring.anchor.dayOfWeek": "Dina tartamtu",
    "recurring.anchor.dayOfMonth": "Tanggal tartamtu",
    "recurring.anchor.firstWorkingDay": ({ unit }) =>
      `Dina kerja pisanan saben ${unit}`,
    "recurring.anchor.lastWorkingDay": ({ unit }) =>
      `Dina kerja pungkasan saben ${unit}`,
    "recurring.dayOfMonth": "Tanggal",
    "recurring.weekday": "Dina",
    "recurring.notePlaceholder": "cth. bayar kos",
    "recurring.helpBase": ({ unit }) =>
      `Otomatis dadi transaksi tenan saben ${unit}, pas app dibukak maneh.`,
    "recurring.helpClamp":
      "Tanggal 29–31 mundur menyang dina pungkasan sasi nek sasine luwih cendhak.",
    "recurring.helpWorkHoliday":
      "Dina kerja nglewati weekend lan libur nasional.",
    "recurring.helpWorkWeekend":
      "Dina kerja nglewati weekend thok — pilih kalender libur ing Utak-atik ben nglewati libur nasional pisan.",
    "recurring.helpEdit": ({ unit }) =>
      `Ngowahi aturan lagi kanggo ${unit} ngarep; sing saiki ora dibaleni.`,

    // describeSchedule
    "schedule.dayOfMonth": ({ day }) => `Tanggal ${day} saben sasi`,
    "schedule.dayOfWeek": ({ weekday }) => `Saben ${weekday}`,
    "schedule.firstWorkingDay": ({ unit }) => `Dina kerja pisanan saben ${unit}`,
    "schedule.lastWorkingDay": ({ unit }) => `Dina kerja pungkasan saben ${unit}`,
    "weekday.long.0": "Minggu",
    "weekday.long.1": "Senin",
    "weekday.long.2": "Selasa",
    "weekday.long.3": "Rebo",
    "weekday.long.4": "Kemis",
    "weekday.long.5": "Jumat",
    "weekday.long.6": "Setu",

    // Reports drawer
    "reports.title": "Rapor",
    "reports.closeAria": "Tutup rapor",
    "reports.empty":
      "Durung ana rapor — durung ana sing rampung kanggo dibiji. Sabar seminggu.",
    "reports.week": "Minggu",
    "reports.month": "Sasi",
    "reports.changeTitle": "Owahan sisa dhuwit vs periode sadurunge",
    "reports.in": ({ amount }) => `${amount} mlebu`,
    "reports.out": ({ amount }) => `${amount} minggat`,

    // Report toast
    "period.weekly": "mingguan",
    "period.monthly": "sasenan",
    "toast.single": ({ period, label, net }) =>
      `Rapor ${period}mu kanggo ${label} metu: sisa ${net}. Ora bisa mlayu.`,
    "toast.multiple": ({ n }) => `${n} rapor anyar. Wektune ngadhepi karusakane.`,
    "toast.view": "Deloki",
    "toast.dismiss": "Skip",

    // Update prompt
    "update.available": "Ana versi anyar Dompet Sat-Set iki.",
    "update.offlineReady": "Dompet Sat-Set wis siap dienggo offline.",
    "update.reload": "Reload",

    // Category manager
    "catMgr.colorAria": ({ name }) => `Warna ${name}`,
    "catMgr.iconAria": ({ name }) => `Ikon ${name}`,
    "catMgr.nameAria": "Jeneng kategori",
    "catMgr.deleteAria": ({ name }) => `Busak ${name}`,
    "catMgr.protectedTitle": "Kategori cadhangan default ora bisa dibusak",
    "catMgr.deleteTitle": "Busak kategori",
    "catMgr.newIconAria": "Ikon kategori anyar",
    "catMgr.newIconPlaceholder": "🙂",
    "catMgr.newNamePlaceholder": "Jeneng kategori anyar",

    // Appearance
    "appearance.language": "Basa",
    "appearance.mode": "Mode",
    "appearance.color": "Warna",
    "appearance.pattern": "Pola",
    "appearance.font": "Font",
    "theme.font.system": "Sistem",
    "theme.font.comic": "Komik",
    "theme.mode.light": "Padhang",
    "theme.mode.dark": "Peteng",
    "theme.mode.system": "Melu Sistem",
    "theme.pattern.none": "Polos",
    "theme.pattern.dots": "Titik",
    "theme.pattern.grid": "Kothak",
    "theme.pattern.diagonal": "Miring",

    // Settings
    "settings.title": "Utak-atik",
    "settings.closeAria": "Tutup setelan",
    "settings.baseCurrency": "Dhuwit Utama",
    "settings.baseCurrencyHelp":
      "Total gabungan lan budget ditampilke nganggo dhuwit iki.",
    "settings.refresh": "Refresh",
    "rate.status.idle": "Durung ke-load",
    "rate.status.loading": "Ngenteni…",
    "rate.status.live": "Kurs live",
    "rate.status.cached": "Kurs kuno (offline)",
    "rate.status.error": "Kurs ora ana",
    "settings.appearance": "Tampilan",
    "settings.reports": "Rapor",
    "settings.notifOn": "Notif urip",
    "settings.notifBlocked": "Notif diblokir karo browsermu",
    "settings.notifUnsupported": "Notif ora bisa ing kene",
    "settings.notifOff": "Notif mati",
    "settings.turnOff": "Patenono",
    "settings.turnOn": "Uripono",
    "settings.enable": "Aktifke",
    "settings.reportsHelp":
      "Rapor digawe saben minggu lan sasi sing rampung. Amarga kabeh mlaku ing browser tanpa server, rapor metu pas kowe mbukak app maneh, dudu pas periodene rampung — ora ana sing keliwat, mung bisa telat sithik.",
    "settings.reportsHelpIos":
      " Browsermu ora nyediakke notif ing kene; nek ing iOS, tambahna app menyang home screen dhisik.",
    "settings.holidays": "Dina Libur",
    "settings.holidayCalendar": "Kalender libur",
    "settings.holidayNone": "Ora ana — dina kerja mung nglewati weekend",
    "settings.region": "Wilayah",
    "settings.regionNone": "Libur nasional wae",
    "holiday.status.off": "Durung milih kalender",
    "holiday.status.idle": "Durung ke-load",
    "holiday.status.loading": "Ngenteni…",
    "holiday.status.live": "Libur ke-load",
    "holiday.status.cached": "Libur kesimpen (offline)",
    "holiday.status.error": "Libur ora ana",
    "settings.holidayHelp":
      "Dienggo kanggo nyelehke langganan sing di-set menyang dina kerja pisanan/pungkasan minggu utawa sasi. Wilayah ditulis nganggo kode standar, lan mung metu nek duwe libur dhewe — nek duwekmu ora ana, tegese wis kecakup nasional.",
    "settings.expenseCategories": "Kategori Boncos",
    "settings.incomeCategories": "Kategori Cuan",
    "settings.data": "Data",
    "settings.about": "Babagan",
    "settings.aboutLine": ({ version }) => `Dompet Sat-Set · ${version}`,

    // Data controls
    "data.exportCsv": "⬇ Export CSV",
    "data.importCsv": "⬆ Import CSV",
    "data.exportBackup": "⬇ Export backup (JSON)",
    "data.restoreBackup": "⬆ Restore backup",
    "data.clearAll": "Busak Kabeh",
    "data.imported": ({ expenses, incomes }) =>
      `Sukses impor ${expenses} boncos, ${incomes} cuan.`,
    "data.skipped": ({ n }) => `${n} baris keliwat.`,
    "data.restoreConfirm":
      "Restore backup iki bakal nimpa kabeh transaksi, kategori, budget, aset, rapor, lan setelan saiki. Terus?",
    "data.restored": "Backup ke-restore.",
    "data.clearConfirm":
      "Busak kabeh transaksi, budget, aset, lan rapor, terus reset kategori? Ora bisa di-undo lho.",
    "data.cleared": "Kabeh data kebusak.",
    "data.help":
      "Kolom CSV: tanggal (YYYY-MM-DD), tipe (expense/income), nominal, dhuwit, kategori, cathetan. File tanpa kolom tipe di-impor dadi boncos. Backup JSON nyimpen kabeh — kalebu kategori, budget, aset, rapor, lan setelan — lan restore nimpa kabeh data saiki.",

    // CSV / backup errors
    "csv.error.empty": "File-ne kothong.",
    "csv.error.missingColumns":
      'Kolom wajib ora ana: "date", "amount", "currency".',
    "csv.error.invalidDate": ({ row, value }) =>
      `Baris ${row}: tanggal ngawur "${value}".`,
    "csv.error.invalidAmount": ({ row }) => `Baris ${row}: nominal ngawur.`,
    "csv.error.missingCurrency": ({ row }) => `Baris ${row}: dhuwit kothong.`,
    "csv.error.unknownType": ({ row, value }) =>
      `Baris ${row}: tipe ora dikenal "${value}".`,
    "backup.error.json": "File-ne dudu JSON sing bener.",
    "backup.error.notBackup":
      "Iki kayane dudu file backup Dompet Sat-Set.",
    "backup.error.version": "Backup iki digawe nganggo versi sing ora didhukung.",
    "backup.error.missingData": "File backup ora ana datane.",
    "backup.error.malformed":
      "File backup rusak (bagiane ilang utawa ngawur).",
    "backup.error.malformedTx": "File backup duwe transaksi sing ngawur.",
    "backup.error.malformedCat": "File backup duwe kategori sing ngawur.",
    "backup.error.readFail": "Ora bisa maca file backup kuwi.",

    // Notifications
    "notify.singleTitle": ({ period }) => `Rapor ${period}mu mlebu. Siap-siap`,
    "notify.singleBody": ({ label, net, income, expense }) =>
      `${label}: sisa ${net} · ${income} mlebu, ${expense} minggat`,
    "notify.multiTitle": ({ n }) => `${n} rapor ngenteni. Ora bisa ngindhar`,

    // Analytics – period comparison
    "compare.title": "Sing owah",
    "compare.subtitle": "vs periode sadurunge",
    "compare.empty": "Durung ana periode sadurunge kanggo dibandhingake.",
    "compare.vsPrev": "vs periode sadurunge",
    "compare.vsPrevAmount": ({ amount }) => `${amount} vs periode sadurunge`,
    "compare.noChange": "tetep",
    "compare.new": "anyar",

    // Analytics – category drill-down
    "category.closeAria": "Tutup rincian kategori",
    "category.empty": "Durung ana belanja ing kategori iki periode iki.",
    "category.shareOfPeriod": ({ pct }) => `${pct}% saka belanja periode iki`,
    "category.transactions": "Transaksi",
    "category.avgPerTx": "Rata-rata / transaksi",
    "category.median": "Median",
    "category.largest": "Paling gedhe",
    "category.trendTitle": "Tren anyar",
    "category.topNotes": "Cathetan dhuwur",

    // Analytics – spend forecast
    "forecast.title": "Ramalan belanja",
    "forecast.subtitle": "Proyeksi saka laju saiki",
    "forecast.empty":
      "Ramalan katon yen minggu utawa sasi saiki wis mlaku.",
    "forecast.thisMonth": "Sasi iki",
    "forecast.thisWeek": "Minggu iki",
    "forecast.approx": "~kira-kira",
    "forecast.weekApproxTitle":
      "Lagi sawetara dina ing seminggu iku sampel cilik, dadi proyeksi mingguan gampang owah.",
    "forecast.projected": ({ amount }) => `Proyeksi ${amount}`,
    "forecast.over": ({ amount }) => `Luwih ${amount}`,
    "forecast.under": ({ amount }) => `Kurang ${amount}`,
    "forecast.onTrack": "Cocog dalan",
    "forecast.spentSoFar": ({ amount }) => `${amount} nganti saiki`,
    "forecast.dayOf": ({ day, total }) => `dina ${day} saka ${total}`,
    "forecast.vsBudget": ({ amount }) => `vs anggaran Sakabehe ${amount}`,
    "forecast.vsAverage": ({ amount }) => `vs rata-rata ${amount}`,

    // Analytics – daily heatmap
    "heatmap.title": "Belanja saben dina",
    "heatmap.subtitle": "26 minggu pungkasan · luwih peteng = luwih akeh",
    "heatmap.empty": "Cathet sawetara belanja kanggo ndeleng pola saben dinamu.",
    "heatmap.aria": "Peta panas kalender belanja saben dina",
    "heatmap.less": "Sithik",
    "heatmap.more": "Akeh",

    // Catch-up
    "catchUp.title": "Nyusul Cathetan",
    "catchUp.close": "Tutup nyusul cathetan",
    "catchUp.progress": ({ done, total }) => `${done} saka ${total} dina wis dicathet`,
    "catchUp.allDone": "Wis rampung kabeh 🎉",
    "catchUp.prevDay": "Dina sadurunge",
    "catchUp.nextDay": "Dina sabanjure",
    "catchUp.dayOf": ({ n, total }) => `Dina ${n} saka ${total}`,
    "catchUp.holiday": "Tanggal abang",
    "catchUp.weekend": "Akhir minggu",
    "catchUp.auto": "otomatis",
    "catchUp.remove": "Busak cathetan",
    "catchUp.markedNoSpend": "✓ Ditandhani ora jajan",
    "catchUp.undo": "Batalke",
    "catchUp.noSpend": "Ora jajan",
    "catchUp.next": "Terus",
    "catchUp.done": "Rampung",
    "catchUp.bannerTitle": ({ n }) => `${n} dina bolong ing cathetanmu`,
    "catchUp.bannerBody": ({ since }) =>
      `Bolonge wiwit ${since}. Isien saiki mumpung isih eling dhuwite minggat menyang ngendi.`,
    "catchUp.bannerHeld": "Rapor kanggo periode kuwi ditahan dhisik nganti mbok isi.",
    "catchUp.start": "Susul",
    "catchUp.skip": "Skip",

    // Assets and fresh start
    "assets.title": "Aset & Saldo",
    "assets.empty": "Isien dhuwit sing mbok duweni saiki — bank, tunai, tabungan — banjur delengen obahe saben nyathet.",
    "assets.setUp": "Isi asetku",
    "assets.current": "Saldo dina iki",
    "assets.breakdown": "{opening} per {date} + {income} cuan − {expense} boncos",
    "assets.starting": "Saldo awal",
    "assets.edit": "Owahi aset",
    "assets.asOf": "Saldo per tanggal",
    "assets.hint": "Isien saldo ing wiwitan dina kuwi. Kabeh sing dicathet wiwit dina kuwi bakal nambah utawa ngurangi totale. Kanggo utang kaya kertu kredit, nganggo angka minus.",
    "assets.name": "Jeneng akun",
    "assets.namePlaceholder": "contone Rekening bank",
    "assets.amount": "Nominal",
    "assets.currency": "Dhuwit",
    "assets.unnamed": "Akun",
    "assets.remove": "Busak {name}",
    "assets.add": "+ Tambah akun",
    "assets.error.amount": "Saben akun sing ana jenenge kudu diisi nominale.",
    "assets.error.income": "Bagean cuan kudu luwih saka nol lan ora oleh ngluwihi isine akun.",
    "assets.addIncome": "+ Sebagian iki cuan",
    "assets.incomePart": "Saka jumlah iki, sing diitung cuan",
    "assets.incomeCategory": "Kategori cuan",
    "assets.removeIncome": "Ora usah diitung cuan",
    "assets.incomeHelp": "Kanggo dhuwit sing lagi mlebu, kaya gaji sasi iki. Aja nglebokake cuan sing wis ana ing transaksimu.",
    "assets.incomePreview": "{income} dicathet dadi cuan tanggal {date}, lan akun iki wiwit saka {rest}. Saldomu tetep padha.",
    "assets.save": "Simpen",
    "assets.cancel": "Batal",
    "fresh.open": "Wiwit Maneh",
    "fresh.title": "Wiwit Maneh",
    "fresh.close": "Tutup wiwit maneh",
    "fresh.intro": "Pilih dina pisanan sing anyar, banjur isien dhuwit sing mbok duweni. Dina bolong sadurunge dilalekake; kategori, budget, transaksi rutin, lan setelan tetep ana.",
    "fresh.startDate": "Wiwit saka",
    "fresh.assets": "Dhuwitmu saiki",
    "fresh.history": "Transaksi lawas",
    "fresh.keep": "Simpen wae",
    "fresh.keepHelp": "Isih bisa dideleng, nanging ora diitung ing rata-rata, biji, lan saldo sing anyar.",
    "fresh.clear": "Busak",
    "fresh.clearHelp": "Mbusak {n} transaksi lan rapor lawas. File backup di-download dhisik.",
    "fresh.clearConfirm": "Backup lagi wae di-download — priksa dhisik file-ne ana. Busak {n} transaksi sadurunge {date}, sisan rapor lawase?",
    "fresh.apply": "Wiwit Maneh",

    // Cloud sync
    "sync.title": "Sinkronisasi",
    "sync.help": "Ben data padha ing kabeh piranti. Mlebua nganggo akun Google sing padha ing saben piranti; data sing wis ana bakal digabung. Datane uga disimpen ing database Firebase aplikasi iki. Nek ora mlebu, data mung ana ing piranti iki.",
    "sync.helpOn": "Owah-owahan ing kene, kalebu sing dibusak, bakal tekan piranti liyane. Nek metu, data tetep ana ing piranti iki lan ing cloud.",
    "sync.signIn": "Mlebu nganggo Google",
    "sync.signingIn": "Lagi mlebu…",
    "sync.signOut": "Metu",
    "sync.status.connecting": "Lagi nyambung…",
    "sync.status.synced": "Wis sinkron",
    "sync.status.offline": "Offline — disinkron nek wis online maneh",
    "sync.status.error": "Ora sinkron",
    "sync.error.denied": "Akun Google iki ora diidini nganggo database-e. Metua dhisik, banjur nganggo akun sing ana ing aturan Firestore-mu.",
    "sync.error.session": "Sesimu wis entek. Mlebu maneh ben terus sinkron.",
    "sync.error.popup": "Browser mblokir jendhela mlebu. Idinana pop-up kanggo situs iki, banjur coba maneh.",
    "sync.error.network": "Ora bisa nyambung menyang Google. Priksa koneksi, banjur coba maneh.",
    "sync.error.unknown": "Ana sing salah. Datamu aman ing piranti iki; coba bukak maneh aplikasine.",
    "sync.allDevices": "Sinkronisasi urip, dadi iki kanggo kabeh pirantimu.",

    // Push notifications
    "push.reminderTitle": "Dina iki durung nyathet",
    "push.reminderBody": "Cathet jajan dina iki mumpung isih eling.",
    "push.reportBody": "Bukak app kanggo ndeleng asile.",
    "push.testTitle": "Notif mlaku 🎉",
    "push.testBody": "Piranti iki oleh notif senajan app-e ditutup.",
    "push.status.needsSync": "Saiki notif mung metu pas kowe mbukak app. Mlebua ing bagian Sinkronisasi ben tetep oleh senajan app ditutup, plus pangeling bengi nek dina kuwi durung nyathet.",
    "push.status.pending": "Lagi nyiapake notif kanggo pas app ditutup…",
    "push.status.on": "✓ Tetep oleh senajan app ditutup: rapor mingguan lan sasian, plus pangeling bengi nek dina kuwi durung nyathet.",
    "push.status.failed": "Piranti iki ora bisa disiapake kanggo notif pas app ditutup. Notif tetep metu pas kowe mbukak app.",

    // Mobile nav / menu
    "menu.open": "Menu",
    "menu.jumpTo": "Lompat menyang",
    "menu.expandAll": "Bukak kabeh",
    "menu.collapseAll": "Tutup kabeh",
    "menu.transactions": "Transaksi",
    "menu.budgets": "Anggaran",
    "menu.grades": "Biji",
  },

  defaultCategoryNames: {
    food: "Jajan & Mangan 🍜",
    transport: "Ngelencer 🚌",
    housing: "Panggonan Ngiyup 🏠",
    entertainment: "Healing & Seneng² 🎬",
    health: "Jaga Nyawa 💊",
    shopping: "Check Out Terus 🛍️",
    gaming: "Mabar Wae 🎮",
    other: "Liya-liya 📦",
    "inc-salary": "Gajian 💼",
    "inc-freelance": "Cuan Sampingan 🧑‍💻",
    "inc-investment": "Cuan Investasi 📈",
    "inc-gift": "Rejeki Nomplok 🎁",
    "inc-other": "Liya-liya 📦",
  },

  daytype: {
    noun: { workday: "dina kerja", dayoff: "dina nganggur" },
    single: {
      workday: [
        "Kabeh duit minggat pas dina kerja. Weekendmu paling liar mung nutup tab browser.",
        "100% boncos dina kerja. Setu Minggu ora metu sepeser — kowe iki sapa ta?",
      ],
      dayoff: [
        "Kabeh karusakanmu pas dina nganggur. Kerja kuwi mung panggonan pemulihan dompet.",
        "Saben boncos kuwi boncos dina libur. Senin–Jumat rekeningmu pura-pura mati.",
      ],
    },
    even: [
      "Dina kerja lan dina nganggur boncose padha persis — dompetmu pancen ora iso maca kalender.",
      "Imbang parah. Kerja utawa libur, duit mantul cepet kaya kilat. Keren, ning keren sing salah.",
    ],
    dominant: [
      ({ top, other, ratio }) =>
        `Pas ${top}, boncos harianmu ${ratio}× ${other}. Dina liyane mung tabungan sing nyamar.`,
      ({ top, other, ratio }) =>
        `${top} mangan ${ratio}× tinimbang ${other}. Kuwi dudu pola blanja, kuwi jerit njaluk tulung.`,
    ],
    lean: [
      ({ top, other }) =>
        `${top} rada ngalahke ${other} dadi dina termahalmu. Kalender wis apal kelemahanmu, ngguyu dheweke.`,
      ({ top }) =>
        `Kowe condhong boros parah pas ${top}. Wani tenan duwe dina favorit kanggo ngobong duit.`,
    ],
    adviceSingle:
      "Cathet pirang dina maneh ben kita bisa nyindhir kowe tenan.",
    adviceDominant: ({ top, ratio }) =>
      `Dina ${top}mu ${ratio}× saka sisane. Gawe "budget seneng²" lan tuhoni, sepisan iki wae.`,
    adviceBalanced:
      "Bocor rata nang ngendi-endi. Siji budget sasenan plus nahan dhiri bakal nulungi.",
    quipDayoff: [
      ({ name }) => `${name} kuwi boncos dina nganggur andhalanmu. Zero kontrol dhiri, jujur.`,
      ({ name }) =>
        `Pas dina nganggur, ${name} sing paling gawe boncos — lan dheweke ngerti kowe bakal ngejarke.`,
    ],
    quipWorkday: ({ name }) => `${name} panggonan duit dina kerjamu bocor meneng-meneng.`,
  },
};
