import type { TranslationDict } from "./types";

/**
 * Bahasa Indonesia — deliberately loose, funny, Jaksel/Gen-Z slang. Not a
 * literal translation; the vibe matters more than the dictionary. Meaning stays
 * recoverable so buttons still make sense.
 */
export const id: TranslationDict = {
  strings: {
    // App shell
    "app.title": "Dompet Sat-Set 💸",
    "app.tagline": "Pantau cuan lu harian, mingguan & bulanan",
    "app.reports": "📊 Rapor",
    "app.settings": "⚙ Atur-atur",
    "app.rateTitle": "Status kurs — pencet buat refresh",
    "rate.pill.idle": "Kurs",
    "rate.pill.loading": "Loading…",
    "rate.pill.live": "Kurs live ✨",
    "rate.pill.cached": "Kurs jadul",
    "rate.pill.error": "Kurs ngambek",

    // Shared field labels / actions
    "field.amount": "Nominal",
    "field.currency": "Mata Uang",
    "field.category": "Kategori",
    "field.date": "Tanggal",
    "common.note": "Catatan (bebas)",
    "common.amountPlaceholder": "0.00",
    "common.add": "Gaskeun",
    "common.uncategorized": "Gak Jelas",
    "kind.expense": "Boncos",
    "kind.income": "Cuan",
    "noun.expense": "pengeluaran",
    "noun.income": "pemasukan",
    "unit.week": "minggu",
    "unit.month": "bulan",
    "unit.plural.day": "hari",
    "unit.plural.week": "minggu",
    "unit.plural.month": "bulan",

    // Period selector
    "period.day": "Harian",
    "period.week": "Mingguan",
    "period.month": "Bulanan",
    "period.tablist": "Periode",
    "period.prev": "Periode sebelumnya",
    "period.next": "Periode selanjutnya",
    "period.today": "Hari Ini",

    // Summary cards
    "summary.net": ({ currency }) => `Sisa Cuan (${currency})`,
    "summary.income": "Duit Masuk",
    "summary.expenses": "Duit Kabur",
    "summary.byCurrency": "Boncos per mata uang",
    "summary.txCount": ({ n }) => `${n} transaksi`,
    "summary.currencyCount": ({ n }) => `${n} mata uang`,

    // Entry form
    "entryForm.addExpense": "Catat Boncos",
    "entryForm.addIncome": "Catat Cuan",
    "entryForm.editExpense": "Edit Boncos",
    "entryForm.editIncome": "Edit Cuan",
    "entryForm.quickAdd": "Tambah kilat",
    "entryForm.entryType": "Jenis catatan",
    "entryForm.notePlaceholderIncome": "cth. gajian bulan ini 🤑",
    "entryForm.notePlaceholderExpense": "cth. jajan bareng bestie",
    "entryForm.saveChanges": "Simpan deh",
    "entryForm.cancel": "Batal ah",

    // Entry list
    "list.transactions": ({ n }) => `Transaksi (${n})`,
    "list.filterAria": "Filter transaksi",
    "filter.all": "Semua",
    "filter.expense": "Boncos",
    "filter.income": "Cuan",
    "list.emptyAll": "Belum ada transaksi periode ini. Kalem dulu.",
    "list.emptyExpense": "Belum boncos periode ini, mantul.",
    "list.emptyIncome": "Belum ada cuan periode ini. Sabar ya bestie.",
    "list.viewAll": ({ n }) => `Liat semua ${n} transaksi`,

    // Entry item actions
    "item.duplicate": ({ noun }) => `Duplikat ${noun}`,
    "item.edit": ({ noun }) => `Edit ${noun}`,
    "item.delete": ({ noun }) => `Hapus ${noun}`,

    // All-entries drawer
    "allEntries.title": "Semua Transaksi",
    "allEntries.close": "Tutup semua transaksi",
    "allEntries.filterType": "Filter per jenis",
    "allEntries.searchPlaceholder": "Cari catatan, kategori, atau tanggal…",
    "allEntries.searchAria": "Cari transaksi",
    "allEntries.filterCategoryAria": "Filter per kategori",
    "allEntries.allCategories": "Semua kategori",
    "allEntries.from": "Dari",
    "allEntries.to": "Sampai",
    "allEntries.clearDates": "Reset rentang tanggal",
    "allEntries.count": ({ n }) => `${n} transaksi`,
    "allEntries.empty": "Gak ada yang cocok sama filter ini, bestie.",

    // Category chart
    "chart.byCategory": "Per Kategori",
    "chart.empty": "Belum ada boncos buat dijadiin grafik.",
    "chart.spendingAria": "Pengeluaran per kategori",
    "chart.total": "Total",

    // Day-type analytics
    "dayType.workdays": "Hari Kerja",
    "dayType.daysOff": "Hari Gabut",
    "dayType.title": "Kapan Lu Boncos",
    "dayType.subtitle": "Sepanjang masa · rata2 = per hari lu jajan",
    "dayType.empty":
      "Catat beberapa boncos dulu, nanti keliatan hari kerja vs hari gabut lu.",
    "dayType.approx": "~kira2",
    "dayType.approxTitle":
      "Beberapa boncos jatuh di tahun yang datanya belum ada, jadi ada libur yang mungkin kehitung hari kerja",
    "dayType.approxTitleShort":
      "Beberapa boncos jatuh di tahun yang datanya belum ada",
    "dayType.perDay": ({ money }) => `${money}/hari`,
    "dayType.days": ({ n, pct }) => `${n} hari · ${pct}%`,
    "dayType.viewAll": "Liat rincian lengkapnya →",
    "dayType.detailsSubtitle": "Rincian sepanjang masa",
    "dayType.closeAria": "Tutup rincian",
    "dayType.viewAria": "Tampilan rincian",
    "view.byCategory": "Per kategori",
    "view.byDayType": "Per jenis hari",
    "dayType.emptyRecorded": "Belum ada boncos tercatat.",
    "dayType.work": ({ money }) => `Kerja ${money}`,
    "dayType.off": ({ money }) => `Gabut ${money}`,
    "dayType.nothingHere": "Kosong melompong di sini.",

    // Trend chart
    "trend.title": "Tren Boncos",
    "trend.aria": ({ n, unit }) =>
      `Boncos ${n} ${unit} terakhir, per kategori`,

    // Month grades
    "grades.title": ({ month }) => `Rapor · ${month}`,
    "grades.spending": "Boncos",
    "grades.savings": "Nabung",
    "grades.vsAverage": "vs rata-rata boncos",
    "grades.vsBudget": "vs budget total",
    "grades.vsIncome": "vs pemasukan",
    "grades.spendingPending":
      "Belum ada yang bisa dinilai. Set budget Total di bawah, atau catat sebulan penuh dulu.",
    "grades.savingsPending":
      "Belum ada pemasukan, jadi nggak ada yang dinilai. Benerin dulu, bos.",
    "grades.ofBudget": ({ total, target, pct }) =>
      `${total} dari ${target} (${pct}%)`,
    "grades.ofAverage": ({ total, target, pct }) =>
      `${total} dari rata-rata ~${target} lu (${pct}%)`,
    "grades.averageNote":
      "Nggak ada budget, jadi lu dinilai dari rata-rata lu sendiri. Standarnya ya lu.",
    "grades.kept": ({ net, income, pct }) =>
      `Nyisa ${net} dari ${income} yang lu dapet (${pct}%)`,

    // Grade tier labels (spending: lower is better)
    "grade.spending.S": "Ampir nggak jajan sama sekali. Jangan sombong lu. 🧎",
    "grade.spending.A": "Lumayan ketat. Ulangin, jangan kendor anjir.",
    "grade.spending.B": "Gitu doang? 'Aman' bukan flex — perketat.",
    "grade.spending.C": "Berantakan, dan lu tau parah belanjaan mana biangnya.",
    "grade.spending.D": "Bro. Ini masalah, dan masalahnya lu.",
    "grade.spending.F": "Lu tekor parah. Stop belanja, serius.",
    // Grade tier labels (savings: higher is better)
    "grade.savings.S": "Nimbun kayak naga. Jangan berani kendor. 🐉",
    "grade.savings.A": "Beneran nabung?? Buktiin bukan hoki.",
    "grade.savings.B": "Bantal dana tipis. Nggak bakal nyelametin lu.",
    "grade.savings.C": "Impas itu cuma kalah pelan-pelan doang.",
    "grade.savings.D": "Lu ngabisin duit yang lu nggak punya. Stop!",
    "grade.savings.F": "Tabungan lu kebakar, lu megang koreknya. Hentikan. 🔥",

    // Budgets
    "budget.title": ({ month }) => `Budget · ${month}`,
    "budget.empty": "Belum set budget. Bikin satu di bawah gih.",
    "budget.overall": "Total",
    "budget.unknown": "Gak Jelas",
    "budget.removeAria": ({ name }) => `Hapus budget ${name}`,
    "budget.over": ({ amount }) => `Kelewat ${amount}`,
    "budget.categoryAria": "Kategori budget",
    "budget.limitPlaceholder": ({ currency }) => `Batas (${currency})`,
    "budget.set": "Set",

    // Recurring
    "recurring.title": "Transaksi Langganan",
    "recurring.empty": "Belum ada langganan. Bikin satu di bawah.",
    "recurring.paused": " · di-pause",
    "recurring.next": "berikutnya",
    "recurring.approxTitle":
      "Data libur tahun ini belum ke-load, jadi tanggalnya bisa geser nanti.",
    "recurring.pause": "Pause",
    "recurring.resume": "Lanjut",
    "recurring.deleteAria": ({ name }) => `Hapus langganan ${name}`,
    "recurring.typeAria": "Jenis langganan",
    "recurring.repeatsAria": "Ngulang tiap",
    "recurring.monthly": "Bulanan",
    "recurring.weekly": "Mingguan",
    "recurring.fallsOn": "Jatuh di",
    "recurring.anchor.dayOfWeek": "Hari tertentu",
    "recurring.anchor.dayOfMonth": "Tanggal tertentu",
    "recurring.anchor.firstWorkingDay": ({ unit }) =>
      `Hari kerja pertama tiap ${unit}`,
    "recurring.anchor.lastWorkingDay": ({ unit }) =>
      `Hari kerja terakhir tiap ${unit}`,
    "recurring.dayOfMonth": "Tanggal",
    "recurring.weekday": "Hari",
    "recurring.notePlaceholder": "cth. bayar kos",
    "recurring.helpBase": ({ unit }) =>
      `Otomatis jadi transaksi beneran tiap ${unit}, pas app dibuka lagi.`,
    "recurring.helpClamp":
      "Tanggal 29–31 mundur ke hari terakhir bulan kalau bulannya lebih pendek.",
    "recurring.helpWorkHoliday":
      "Hari kerja skip weekend sama libur nasional.",
    "recurring.helpWorkWeekend":
      "Hari kerja skip weekend doang — pilih kalender libur di Atur-atur biar skip libur nasional juga.",
    "recurring.helpEdit": ({ unit }) =>
      `Ngedit aturan baru ngefek ${unit} depan; yang sekarang gak diulang.`,

    // describeSchedule
    "schedule.dayOfMonth": ({ day }) => `Tanggal ${day} tiap bulan`,
    "schedule.dayOfWeek": ({ weekday }) => `Tiap ${weekday}`,
    "schedule.firstWorkingDay": ({ unit }) => `Hari kerja pertama tiap ${unit}`,
    "schedule.lastWorkingDay": ({ unit }) => `Hari kerja terakhir tiap ${unit}`,
    "weekday.long.0": "Minggu",
    "weekday.long.1": "Senin",
    "weekday.long.2": "Selasa",
    "weekday.long.3": "Rabu",
    "weekday.long.4": "Kamis",
    "weekday.long.5": "Jumat",
    "weekday.long.6": "Sabtu",

    // Reports drawer
    "reports.title": "Rapor",
    "reports.closeAria": "Tutup rapor",
    "reports.empty":
      "Belum ada rapor — belum ada yang kelar buat dinilai. Sabar seminggu.",
    "reports.week": "Minggu",
    "reports.month": "Bulan",
    "reports.changeTitle": "Perubahan sisa cuan vs periode sebelumnya",
    "reports.in": ({ amount }) => `${amount} masuk`,
    "reports.out": ({ amount }) => `${amount} kabur`,

    // Report toast
    "period.weekly": "mingguan",
    "period.monthly": "bulanan",
    "toast.single": ({ period, label, net }) =>
      `Rapor ${period} lu buat ${label} nongol: sisa ${net}. Nggak bisa kabur.`,
    "toast.multiple": ({ n }) => `${n} rapor baru. Saatnya hadapi kerusakannya.`,
    "toast.view": "Liat",
    "toast.dismiss": "Skip",

    // Update prompt
    "update.available": "Ada versi baru Dompet Sat-Set nih.",
    "update.offlineReady": "Dompet Sat-Set udah siap dipake offline.",
    "update.reload": "Reload",

    // Category manager
    "catMgr.colorAria": ({ name }) => `Warna ${name}`,
    "catMgr.iconAria": ({ name }) => `Ikon ${name}`,
    "catMgr.nameAria": "Nama kategori",
    "catMgr.deleteAria": ({ name }) => `Hapus ${name}`,
    "catMgr.protectedTitle": "Kategori cadangan default gak bisa dihapus",
    "catMgr.deleteTitle": "Hapus kategori",
    "catMgr.newIconAria": "Ikon kategori baru",
    "catMgr.newIconPlaceholder": "🙂",
    "catMgr.newNamePlaceholder": "Nama kategori baru",

    // Appearance
    "appearance.language": "Bahasa",
    "appearance.mode": "Mode",
    "appearance.color": "Warna",
    "appearance.pattern": "Pola",
    "appearance.font": "Font",
    "theme.font.system": "Sistem",
    "theme.font.comic": "Komik",
    "theme.mode.light": "Terang",
    "theme.mode.dark": "Gelap",
    "theme.mode.system": "Ikut Sistem",
    "theme.pattern.none": "Polos",
    "theme.pattern.dots": "Titik",
    "theme.pattern.grid": "Kotak",
    "theme.pattern.diagonal": "Miring",

    // Settings
    "settings.title": "Atur-atur",
    "settings.closeAria": "Tutup pengaturan",
    "settings.baseCurrency": "Mata Uang Utama",
    "settings.baseCurrencyHelp":
      "Total gabungan sama budget ditampilin pakai mata uang ini.",
    "settings.refresh": "Refresh",
    "rate.status.idle": "Belum ke-load",
    "rate.status.loading": "Loading…",
    "rate.status.live": "Kurs live",
    "rate.status.cached": "Kurs jadul (offline)",
    "rate.status.error": "Kurs gak tersedia",
    "settings.appearance": "Tampilan",
    "settings.reports": "Rapor",
    "settings.notifOn": "Notif nyala",
    "settings.notifBlocked": "Notif diblokir sama browser lu",
    "settings.notifUnsupported": "Notif gak bisa di sini",
    "settings.notifOff": "Notif mati",
    "settings.turnOff": "Matiin",
    "settings.turnOn": "Nyalain",
    "settings.enable": "Aktifin",
    "settings.reportsHelp":
      "Rapor dibikin tiap minggu sama bulan yang kelar. Karena semua jalan di browser tanpa server, rapor muncul pas lu buka app lagi, bukan pas periodenya kelar — gak ada yang keskip, cuma mungkin telat dikit.",
    "settings.reportsHelpIos":
      " Browser lu gak nyediain notif di sini; kalau di iOS, add app ke home screen dulu ya.",
    "settings.holidays": "Hari Libur",
    "settings.holidayCalendar": "Kalender libur",
    "settings.holidayNone": "Gak ada — hari kerja cuma skip weekend",
    "settings.region": "Wilayah",
    "settings.regionNone": "Libur nasional aja",
    "holiday.status.off": "Belum pilih kalender",
    "holiday.status.idle": "Belum ke-load",
    "holiday.status.loading": "Loading…",
    "holiday.status.live": "Libur ke-load",
    "holiday.status.cached": "Libur tersimpan (offline)",
    "holiday.status.error": "Libur gak tersedia",
    "settings.holidayHelp":
      "Dipake buat naruh langganan yang di-set ke hari kerja pertama/terakhir minggu atau bulan. Wilayah ditulis pakai kode standar, dan cuma muncul kalau punya libur sendiri — kalau punya lu gak ada, berarti udah kecakup nasional.",
    "settings.expenseCategories": "Kategori Boncos",
    "settings.incomeCategories": "Kategori Cuan",
    "settings.data": "Data",
    "settings.about": "Tentang",
    "settings.aboutLine": ({ version }) => `Dompet Sat-Set · ${version}`,

    // Data controls
    "data.exportCsv": "⬇ Export CSV",
    "data.importCsv": "⬆ Import CSV",
    "data.exportBackup": "⬇ Export backup (JSON)",
    "data.restoreBackup": "⬆ Restore backup",
    "data.clearAll": "Hapus Semua",
    "data.imported": ({ expenses, incomes }) =>
      `Berhasil impor ${expenses} boncos, ${incomes} cuan.`,
    "data.skipped": ({ n }) => `${n} baris keskip.`,
    "data.restoreConfirm":
      "Restore backup ini bakal nimpa semua transaksi, kategori, budget, aset, rapor, sama pengaturan sekarang. Lanjut?",
    "data.restored": "Backup ke-restore.",
    "data.clearConfirm":
      "Hapus semua transaksi, budget, aset, sama rapor, terus reset kategori? Gak bisa di-undo lho.",
    "data.cleared": "Semua data kehapus.",
    "data.help":
      "Kolom CSV: tanggal (YYYY-MM-DD), tipe (expense/income), nominal, mata uang, kategori, catatan. File tanpa kolom tipe di-impor sebagai boncos. Backup JSON nyimpen semuanya — termasuk kategori, budget, aset, rapor, sama pengaturan — dan restore nimpa semua data sekarang.",

    // CSV / backup errors
    "csv.error.empty": "File-nya kosong.",
    "csv.error.missingColumns":
      'Kolom wajib gak ada: "date", "amount", "currency".',
    "csv.error.invalidDate": ({ row, value }) =>
      `Baris ${row}: tanggal ngaco "${value}".`,
    "csv.error.invalidAmount": ({ row }) => `Baris ${row}: nominal ngaco.`,
    "csv.error.missingCurrency": ({ row }) => `Baris ${row}: mata uang kosong.`,
    "csv.error.unknownType": ({ row, value }) =>
      `Baris ${row}: tipe gak dikenal "${value}".`,
    "backup.error.json": "File-nya bukan JSON yang bener.",
    "backup.error.notBackup":
      "Ini kayaknya bukan file backup Dompet Sat-Set deh.",
    "backup.error.version": "Backup ini dibikin pakai versi yang gak didukung.",
    "backup.error.missingData": "File backup gak ada datanya.",
    "backup.error.malformed":
      "File backup rusak (bagiannya ilang atau ngaco).",
    "backup.error.malformedTx": "File backup punya transaksi yang ngaco.",
    "backup.error.malformedCat": "File backup punya kategori yang ngaco.",
    "backup.error.readFail": "Gak bisa baca file backup itu.",

    // Notifications
    "notify.singleTitle": ({ period }) => `Rapor ${period} lu masuk. Siap-siap`,
    "notify.singleBody": ({ label, net, income, expense }) =>
      `${label}: sisa ${net} · ${income} masuk, ${expense} kabur`,
    "notify.multiTitle": ({ n }) => `${n} rapor nunggu. Nggak bisa ngindar`,

    // Analytics – period comparison
    "compare.title": "Yang berubah",
    "compare.subtitle": "vs periode sebelumnya",
    "compare.empty": "Belum ada periode sebelumnya untuk dibandingkan.",
    "compare.vsPrev": "vs periode sebelumnya",
    "compare.vsPrevAmount": ({ amount }) => `${amount} vs periode sebelumnya`,
    "compare.noChange": "tetap",
    "compare.new": "baru",

    // Analytics – category drill-down
    "category.closeAria": "Tutup detail kategori",
    "category.empty": "Belum ada pengeluaran di kategori ini periode ini.",
    "category.shareOfPeriod": ({ pct }) => `${pct}% dari pengeluaran periode ini`,
    "category.transactions": "Transaksi",
    "category.avgPerTx": "Rata-rata / transaksi",
    "category.median": "Median",
    "category.largest": "Terbesar",
    "category.trendTitle": "Tren terkini",
    "category.topNotes": "Catatan teratas",

    // Analytics – spend forecast
    "forecast.title": "Perkiraan pengeluaran",
    "forecast.subtitle": "Proyeksi dari laju saat ini",
    "forecast.empty":
      "Perkiraan muncul begitu minggu atau bulan berjalan sudah dimulai.",
    "forecast.thisMonth": "Bulan ini",
    "forecast.thisWeek": "Minggu ini",
    "forecast.approx": "~kira-kira",
    "forecast.weekApproxTitle":
      "Baru beberapa hari dalam seminggu itu sampel kecil, jadi proyeksi mingguan gampang berubah.",
    "forecast.projected": ({ amount }) => `Proyeksi ${amount}`,
    "forecast.over": ({ amount }) => `Lebih ${amount}`,
    "forecast.under": ({ amount }) => `Kurang ${amount}`,
    "forecast.onTrack": "Sesuai jalur",
    "forecast.spentSoFar": ({ amount }) => `${amount} sejauh ini`,
    "forecast.dayOf": ({ day, total }) => `hari ${day} dari ${total}`,
    "forecast.vsBudget": ({ amount }) => `vs anggaran Keseluruhan ${amount}`,
    "forecast.vsAverage": ({ amount }) => `vs rata-rata ${amount}`,

    // Analytics – daily heatmap
    "heatmap.title": "Pengeluaran harian",
    "heatmap.subtitle": "26 minggu terakhir · lebih gelap = lebih banyak",
    "heatmap.empty": "Catat beberapa pengeluaran untuk melihat pola harianmu.",
    "heatmap.aria": "Peta panas kalender pengeluaran harian",
    "heatmap.less": "Sedikit",
    "heatmap.more": "Banyak",

    // Catch-up
    "catchUp.title": "Kejar Ketinggalan",
    "catchUp.close": "Tutup kejar ketinggalan",
    "catchUp.progress": ({ done, total }) => `${done} dari ${total} hari udah dicatat`,
    "catchUp.allDone": "Udah kelar semua 🎉",
    "catchUp.prevDay": "Hari sebelumnya",
    "catchUp.nextDay": "Hari berikutnya",
    "catchUp.dayOf": ({ n, total }) => `Hari ${n} dari ${total}`,
    "catchUp.holiday": "Tanggal merah",
    "catchUp.weekend": "Akhir pekan",
    "catchUp.auto": "otomatis",
    "catchUp.remove": "Hapus catatan",
    "catchUp.markedNoSpend": "✓ Ditandai gak jajan",
    "catchUp.undo": "Batalin",
    "catchUp.noSpend": "Gak jajan",
    "catchUp.next": "Lanjut",
    "catchUp.done": "Kelar",
    "catchUp.bannerTitle": ({ n }) => `${n} hari bolong di catatanmu`,
    "catchUp.bannerBody": ({ since }) =>
      `Bolongnya mulai ${since}. Isi sekarang selagi masih inget duitnya ke mana.`,
    "catchUp.bannerHeld": "Rapor buat periode itu ditahan dulu sampai kamu isi.",
    "catchUp.start": "Kejar",
    "catchUp.skip": "Skip",

    // Assets and fresh start
    "assets.title": "Aset & Saldo",
    "assets.empty": "Isi duit yang lu punya sekarang — bank, tunai, tabungan — terus liat geraknya tiap nyatet.",
    "assets.setUp": "Isi aset gue",
    "assets.current": "Saldo hari ini",
    "assets.breakdown": "{opening} per {date} + {income} cuan − {expense} boncos",
    "assets.starting": "Saldo awal",
    "assets.edit": "Edit aset",
    "assets.asOf": "Saldo per tanggal",
    "assets.hint": "Isi saldo di awal hari itu. Semua yang dicatat mulai hari itu bakal nambah atau ngurangin totalnya. Buat utang kayak kartu kredit, pakai angka minus.",
    "assets.name": "Nama akun",
    "assets.namePlaceholder": "mis. Rekening bank",
    "assets.amount": "Nominal",
    "assets.currency": "Mata uang",
    "assets.unnamed": "Akun",
    "assets.remove": "Hapus {name}",
    "assets.add": "+ Tambah akun",
    "assets.error.amount": "Tiap akun yang ada namanya harus diisi nominalnya.",
    "assets.error.income": "Bagian cuan harus lebih dari nol dan gak boleh lebih gede dari isi akunnya.",
    "assets.addIncome": "+ Sebagian ini cuan",
    "assets.incomePart": "Dari jumlah ini, yang dihitung cuan",
    "assets.incomeCategory": "Kategori cuan",
    "assets.removeIncome": "Gak usah dihitung cuan",
    "assets.incomeHelp": "Buat duit yang baru masuk, kayak gaji bulan ini. Jangan masukin cuan yang udah ada di transaksi lu.",
    "assets.incomePreview": "{income} dicatat sebagai cuan tanggal {date}, dan akun ini mulai dari {rest}. Saldo lu tetep sama.",
    "assets.save": "Simpan",
    "assets.cancel": "Batal",
    "fresh.open": "Mulai dari Nol",
    "fresh.title": "Mulai dari Nol",
    "fresh.close": "Tutup mulai dari nol",
    "fresh.intro": "Pilih hari pertama yang baru, terus isi duit yang lu punya. Hari bolong sebelumnya dilupain; kategori, budget, transaksi rutin, sama pengaturan tetep ada.",
    "fresh.startDate": "Mulai dari",
    "fresh.assets": "Duit lu sekarang",
    "fresh.history": "Transaksi lama",
    "fresh.keep": "Simpan aja",
    "fresh.keepHelp": "Masih bisa diliat, tapi gak dihitung ke rata-rata, nilai, sama saldo yang baru.",
    "fresh.clear": "Hapus",
    "fresh.clearHelp": "Ngehapus {n} transaksi sama rapor lama. File backup di-download dulu.",
    "fresh.clearConfirm": "Backup barusan di-download — cek dulu file-nya ada. Hapus {n} transaksi sebelum {date}, sekalian rapor lamanya?",
    "fresh.apply": "Mulai dari Nol",

    // Cloud sync
    "sync.title": "Sinkronisasi",
    "sync.help": "Biar data sama di semua perangkat lu. Masuk pakai akun Google yang sama di tiap perangkat; data yang udah ada bakal digabung. Datanya juga disimpen di database Firebase aplikasi ini. Kalau gak masuk, data cuma ada di perangkat ini.",
    "sync.helpOn": "Perubahan di sini, termasuk yang dihapus, bakal nyampe ke perangkat lain. Kalau keluar, data tetep ada di perangkat ini sama di cloud.",
    "sync.signIn": "Masuk pakai Google",
    "sync.signingIn": "Lagi masuk…",
    "sync.signOut": "Keluar",
    "sync.status.connecting": "Lagi nyambung…",
    "sync.status.synced": "Udah sinkron",
    "sync.status.offline": "Offline — disinkron pas online lagi",
    "sync.status.error": "Gak sinkron",
    "sync.error.denied": "Akun Google ini gak diizinin pakai database-nya. Keluar dulu, terus pakai akun yang ada di aturan Firestore lu.",
    "sync.error.session": "Sesi lu udah habis. Masuk lagi biar lanjut sinkron.",
    "sync.error.popup": "Browser ngeblokir jendela masuk. Izinin pop-up buat situs ini, terus coba lagi.",
    "sync.error.network": "Gak bisa nyambung ke Google. Cek koneksi, terus coba lagi.",
    "sync.error.unknown": "Ada yang salah. Data lu aman di perangkat ini; coba buka ulang aplikasinya.",
    "sync.allDevices": "Sinkronisasi nyala, jadi ini berlaku di semua perangkat lu.",

    // Push notifications
    "push.reminderTitle": "Hari ini belum nyatet",
    "push.reminderBody": "Catet jajan hari ini selagi masih inget.",
    "push.reportBody": "Buka app buat liat hasilnya.",
    "push.testTitle": "Notif jalan 🎉",
    "push.testBody": "Perangkat ini dapet notif walau app-nya ditutup.",
    "push.status.needsSync": "Sekarang notif cuma muncul pas lu buka app. Masuk di bagian Sinkronisasi biar tetep dapet walau app ditutup, plus pengingat malem kalau hari itu belum nyatet.",
    "push.status.pending": "Lagi nyiapin notif buat pas app ditutup…",
    "push.status.on": "✓ Tetep dapet walau app ditutup: rapor mingguan sama bulanan, plus pengingat malem kalau hari itu belum nyatet.",
    "push.status.failed": "Perangkat ini gak bisa disiapin buat notif pas app ditutup. Notif tetep muncul pas lu buka app.",

    // Mobile nav / menu
    "menu.open": "Menu",
    "menu.jumpTo": "Lompat ke",
    "menu.expandAll": "Buka semua",
    "menu.collapseAll": "Tutup semua",
    "menu.transactions": "Transaksi",
    "menu.budgets": "Anggaran",
    "menu.grades": "Nilai",
  },

  defaultCategoryNames: {
    food: "Jajan & Kulineran 🍜",
    transport: "Ngamen Jalanan 🚌",
    housing: "Tempat Berteduh 🏠",
    entertainment: "Healing & Senang² 🎬",
    health: "Jaga Nyawa 💊",
    shopping: "Check Out Terus 🛍️",
    gaming: "Mabar Terus 🎮",
    other: "Lain-lain 📦",
    "inc-salary": "Gajian 💼",
    "inc-freelance": "Cuan Sampingan 🧑‍💻",
    "inc-investment": "Cuan Investasi 📈",
    "inc-gift": "Rejeki Nomplok 🎁",
    "inc-other": "Lain-lain 📦",
  },

  daytype: {
    noun: { workday: "hari kerja", dayoff: "hari gabut" },
    single: {
      workday: [
        "Semua duit kabur pas hari kerja. Weekend lu paling liar cuma nutup tab browser.",
        "100% boncos hari kerja. Sabtu Minggu gak keluar sepeser pun — lu ini siapa sih?",
      ],
      dayoff: [
        "Semua kerusakan lu pas hari gabut. Kerja tuh cuma tempat pemulihan dompet.",
        "Tiap boncos itu boncos hari libur. Senin–Jumat rekening lu pura-pura mati.",
      ],
    },
    even: [
      "Hari kerja sama hari gabut boncosnya sama persis — dompet lu emang gak bisa baca kalender.",
      "Imbang parah. Kerja atau libur, duit mental secepat kilat. Keren, tapi keren yang salah.",
    ],
    dominant: [
      ({ top, other, ratio }) =>
        `Pas ${top}, boncos harian lu ${ratio}× ${other}. Hari lainnya mah tabungan nyamar doang.`,
      ({ top, other, ratio }) =>
        `${top} makan ${ratio}× lipat dari ${other}. Itu bukan pola belanja, itu jeritan minta tolong.`,
    ],
    lean: [
      ({ top, other }) =>
        `${top} dikit ngalahin ${other} jadi hari termahal lu. Kalender udah hafal kelemahan lu, ketawa dia.`,
      ({ top }) =>
        `Lu condong boros parah pas ${top}. Berani banget punya hari favorit buat ngebakar duit.`,
    ],
    adviceSingle:
      "Catat beberapa hari lagi biar kita bisa nyindir lu beneran.",
    adviceDominant: ({ top, ratio }) =>
      `Hari ${top} lu ${ratio}× dari sisanya. Bikin "budget senang²" dan patuhi, sekali ini aja.`,
    adviceBalanced:
      "Bocor rata di mana-mana. Satu budget bulanan plus nahan diri bakal ngebantu.",
    quipDayoff: [
      ({ name }) => `${name} itu boncos hari gabut andalan lu. Zero kontrol diri, jujur.`,
      ({ name }) =>
        `Pas hari gabut, ${name} yang paling bikin boncos — dan dia tau lu bakal ngebiarin.`,
    ],
    quipWorkday: ({ name }) => `${name} tempat duit hari kerja lu bocor diam-diam.`,
  },
};
