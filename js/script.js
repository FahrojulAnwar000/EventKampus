
// ===================================
// EVENTKAMPUS - JAVASCRIPT
// ===================================

// Array untuk menyimpan data kegiatan
let daftarKegiatan = [];

// Mengambil data peserta dari LocalStorage
let daftarPeserta = JSON.parse(
    localStorage.getItem("pesertaEventKampus")
) || [];

// Elemen DOM
const eventList = document.getElementById("eventList");
const participantList = document.getElementById("participantList");
const form = document.getElementById("registrationForm");
const formMessage = document.getElementById("formMessage");

// ===================================
// 1. MENGAMBIL DATA MENGGUNAKAN AJAX
// ===================================

$(document).ready(function () {

    $.ajax({
        url: "data/kegiatan.json",
        method: "GET",
        dataType: "json",

        success: function (data) {
            daftarKegiatan = data;

            tampilkanKegiatan();
            isiPilihanKegiatan();

            $("#eventList").hide().fadeIn(800);

            console.log("Data kegiatan berhasil dimuat!");
        },

        error: function () {
            $("#eventList").html(
                "<p>Gagal memuat data kegiatan. Silakan coba lagi.</p>"
            );
        }
    });

    // Efek jQuery ketika mouse diarahkan ke kartu
    $("#eventList").on("mouseenter", ".event-card", function () {
        $(this).css("border-color", "#f59e0b");
    });

    $("#eventList").on("mouseleave", ".event-card", function () {
        $(this).css("border-color", "#263650");
    });

    // Event click pada tombol sembunyikan/tampilkan peserta
    $("<button>", {
        text: "Tampilkan / Sembunyikan Peserta",
        class: "btn-primary",
        id: "toggleParticipants"
    }).insertBefore("#participantList");

    $("#toggleParticipants").click(function () {
        $("#participantList").slideToggle(400);
    });

    // Event dinamis menggunakan jQuery .on()
    $("#eventList").on("click", ".register-event", function () {
        const id = Number($(this).attr("data-id"));

        $("#pilihanKegiatan").val(String(id));

        $("html, body").animate({
            scrollTop: $("#pendaftaran").offset().top - 70
        }, 600);
    });

    // Event keyup untuk memeriksa input nama
    $("#nama").keyup(function () {
        if ($(this).val().length > 0) {
            $(this).css("border-color", "#16a34a");
        } else {
            $(this).css("border-color", "#3a4a63");
        }
    });

    // Menampilkan data peserta
    tampilkanPeserta();
});


// ===================================
// 2. MENAMPILKAN KEGIATAN
// ===================================

function tampilkanKegiatan() {

    eventList.innerHTML = "";

    daftarKegiatan.forEach(function (kegiatan) {

        const kartu = document.createElement("article");

        kartu.className = "event-card";

        kartu.innerHTML = `
            <img src="${kegiatan.gambar}" alt="${kegiatan.nama}">

            <div class="event-info">
                <span class="tagline">${kegiatan.kategori}</span>

                <h3>${kegiatan.nama}</h3>

                <p>
                    📅 ${kegiatan.tanggal}<br>
                    🕒 ${kegiatan.waktu}<br>
                    📍 ${kegiatan.lokasi}
                </p>

                <p>${kegiatan.deskripsi}</p>
<div class="event-actions">
    <button class="btn-primary detail-event"
        data-id="${kegiatan.id}">
        Lihat Detail
    </button>

    <button class="btn-primary register-event"
        data-id="${kegiatan.id}">
        Daftar
    </button>
</div>
            </div>
        `;

        eventList.appendChild(kartu);
    });
}


// ===================================
// 3. MENGISI PILIHAN KEGIATAN
// ===================================

function isiPilihanKegiatan() {

    const pilihan = document.getElementById("pilihanKegiatan");

    pilihan.innerHTML =
        '<option value="">-- Pilih Kegiatan --</option>';

    for (let kegiatan of daftarKegiatan) {

        const option = document.createElement("option");

        option.value = kegiatan.id;
        option.textContent = kegiatan.nama;

        pilihan.appendChild(option);
    }
}


// ===================================
// 4. VALIDASI DAN PENDAFTARAN
// ===================================

form.addEventListener("submit", function (event) {

    event.preventDefault();

    // Mengambil nilai menggunakan jQuery
    const nama = $("#nama").val().trim();
    const nim = $("#nim").val().trim();
    const email = $("#email").val().trim();
    const telepon = $("#telepon").val().trim();
    const kegiatanId = $("#pilihanKegiatan").val();

    // Validasi data kosong
    if (!nama || !nim || !email || !telepon || !kegiatanId) {
        tampilkanPesan("Semua kolom wajib diisi!", "error");
        return;
    }

    // Validasi nama
    if (nama.length < 3) {
        tampilkanPesan("Nama minimal 3 karakter!", "error");
        return;
    }

    // Validasi NIM
    if (!/^\d{5,20}$/.test(nim)) {
        tampilkanPesan("NIM harus berupa 5-20 angka!", "error");
        return;
    }

    // Validasi email
    const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!polaEmail.test(email)) {
        tampilkanPesan("Format email tidak valid!", "error");
        return;
    }

    // Validasi nomor telepon
    if (!/^08\d{8,11}$/.test(telepon)) {
        tampilkanPesan(
            "Nomor telepon harus diawali 08 dan berisi 10-13 angka!",
            "error"
        );
        return;
    }

    // Mencari kegiatan yang dipilih
    const kegiatanDipilih = daftarKegiatan.find(
        item => item.id === Number(kegiatanId)
    );

    if (!kegiatanDipilih) {
        tampilkanPesan("Kegiatan tidak ditemukan!", "error");
        return;
    }

    // Mencegah NIM mendaftar dua kali pada kegiatan yang sama
    const sudahTerdaftar = daftarPeserta.some(function (peserta) {
        return peserta.nim === nim &&
               peserta.kegiatanId === Number(kegiatanId);
    });

    if (sudahTerdaftar) {
        tampilkanPesan(
            "NIM ini sudah terdaftar pada kegiatan tersebut!",
            "error"
        );
        return;
    }

    // Membuat objek peserta
    const pesertaBaru = {
        id: Date.now(),
        nama: nama,
        nim: nim,
        email: email,
        telepon: telepon,
        kegiatanId: Number(kegiatanId),
        kegiatan: kegiatanDipilih.nama
    };

    // Menambahkan ke array
    daftarPeserta.push(pesertaBaru);

    // Menyimpan ke LocalStorage
    simpanPeserta();

    // Memperbarui tampilan
    tampilkanPeserta();

    tampilkanPesan(
        "Pendaftaran berhasil! Terima kasih sudah mendaftar.",
        "success"
    );

    // Mengosongkan formulir
    form.reset();
    $("#nama").css("border-color", "#3a4a63");

});


// ===================================
// 5. NOTIFIKASI
// ===================================

function tampilkanPesan(pesan, jenis) {

    $("#formMessage")
        .text(pesan)
        .css("color", jenis === "success" ? "#4ade80" : "#f87171")
        .hide()
        .fadeIn(300);
}


// ===================================
// 6. MENYIMPAN DATA PESERTA
// ===================================

function simpanPeserta() {

    localStorage.setItem(
        "pesertaEventKampus",
        JSON.stringify(daftarPeserta)
    );

}


// ===================================
// 7. MENAMPILKAN DAFTAR PESERTA
// ===================================

function tampilkanPeserta() {

    // Menggunakan DOM
    participantList.innerHTML = "";

    if (daftarPeserta.length === 0) {

        participantList.textContent =
            "Belum ada peserta yang mendaftar.";

        return;
    }

    const tabel = document.createElement("table");

    tabel.style.width = "100%";
    tabel.style.borderCollapse = "collapse";

    tabel.innerHTML = `
        <thead>
            <tr>
                <th>No</th>
                <th>Nama</th>
                <th>NIM</th>
                <th>Kegiatan</th>
                <th>Aksi</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    const tbody = tabel.querySelector("tbody");

    daftarPeserta.forEach(function (peserta, index) {

        const baris = document.createElement("tr");

        const data = [
            index + 1,
            peserta.nama,
            peserta.nim,
            peserta.kegiatan
        ];

        data.forEach(function (nilai) {

            const kolom = document.createElement("td");

            kolom.textContent = nilai;
            kolom.style.padding = "12px";
            kolom.style.borderBottom = "1px solid #3a4a63";

            baris.appendChild(kolom);
        });

        const kolomAksi = document.createElement("td");

        const tombolHapus = document.createElement("button");

        tombolHapus.textContent = "Hapus";
        tombolHapus.className = "btn-primary";
        tombolHapus.style.background = "#dc2626";
        tombolHapus.style.color = "white";
        tombolHapus.dataset.id = peserta.id;

        kolomAksi.appendChild(tombolHapus);
        kolomAksi.style.padding = "12px";

        baris.appendChild(kolomAksi);

        tbody.appendChild(baris);

    });

    participantList.appendChild(tabel);

    // Event click menggunakan jQuery untuk tombol dinamis
    $("#participantList").off("click", ".btn-primary");

    $("#participantList").on(
        "click",
        ".btn-primary",
        function () {

            const id = Number($(this).attr("data-id"));

            const konfirmasi = confirm(
                "Apakah kamu yakin ingin menghapus peserta ini?"
            );

            if (!konfirmasi) {
                return;
            }

            // Menghapus data dari array
            daftarPeserta = daftarPeserta.filter(
                peserta => peserta.id !== id
            );

            // Memperbarui LocalStorage
            simpanPeserta();

            // Efek jQuery dan manipulasi elemen
            $(this).closest("tr").fadeOut(300, function () {

                tampilkanPeserta();

            });

        }
    );

}

function filterKegiatan() {

    const keyword = $("#searchEvent").val().toLowerCase();
    const kategori = $("#filterCategory").val();

    const hasilFilter = daftarKegiatan.filter(function (kegiatan) {

        const cocokNama = kegiatan.nama
            .toLowerCase()
            .includes(keyword);

        const cocokKategori = kategori === "" ||
            kegiatan.kategori === kategori;

        return cocokNama && cocokKategori;

    });

    eventList.innerHTML = "";

    hasilFilter.forEach(function (kegiatan) {

        const kartu = document.createElement("article");

        kartu.className = "event-card";

        kartu.innerHTML = `
            <img src="${kegiatan.gambar}" alt="${kegiatan.nama}">

            <div class="event-info">
                <span class="tagline">${kegiatan.kategori}</span>
                <h3>${kegiatan.nama}</h3>

                <p>
                    📅 ${kegiatan.tanggal}<br>
                    🕒 ${kegiatan.waktu}<br>
                    📍 ${kegiatan.lokasi}
                </p>

                <p>${kegiatan.deskripsi}</p>

                <button class="btn-primary register-event"
                    data-id="${kegiatan.id}">
                    Daftar Kegiatan
                </button>
            </div>
        `;

        eventList.appendChild(kartu);

    });

    $("#eventCount").text(
        "Menampilkan " + hasilFilter.length +
        " dari " + daftarKegiatan.length + " kegiatan"
    );

    if (hasilFilter.length === 0) {
        $("#eventList").html(
            "<p>Kegiatan tidak ditemukan.</p>"
        );
    }
}

// Event pencarian
$("#searchEvent").on("input", filterKegiatan);

// Event filter kategori
$("#filterCategory").on("change", filterKegiatan);

// Event reset
$("#resetFilter").on("click", function () {

    $("#searchEvent").val("");
    $("#filterCategory").val("");

    filterKegiatan();

});


// MEMBUKA DETAIL KEGIATAN
$(document).on("click", ".detail-event", function () {

    const id = Number($(this).attr("data-id"));

    const kegiatan = daftarKegiatan.find(
        item => item.id === id
    );

    if (!kegiatan) return;

    $("#modalContent").html(`
        <img src="${kegiatan.gambar}" alt="${kegiatan.nama}">

        <span class="tagline">${kegiatan.kategori}</span>

        <h2>${kegiatan.nama}</h2>

        <p>${kegiatan.deskripsi}</p>

        <p>📅 Tanggal: ${kegiatan.tanggal}</p>
        <p>🕒 Waktu: ${kegiatan.waktu}</p>
        <p>📍 Lokasi: ${kegiatan.lokasi}</p>

        <p>
            Silakan daftarkan diri untuk mengikuti kegiatan ini.
        </p>
    `);

    $("#modalRegister").attr("data-id", id);

    $("#eventModal").css("display", "flex").hide().fadeIn(300);

});

// TOMBOL TUTUP POPUP
$("#closeModal").click(function () {
    $("#eventModal").fadeOut(300);
});

// KLIK DI LUAR POPUP
$("#eventModal").click(function (event) {

    if (event.target === this) {
        $(this).fadeOut(300);
    }

});

// TOMBOL DAFTAR DARI POPUP
$("#modalRegister").click(function () {

    const id = Number($(this).attr("data-id"));

    $("#eventModal").fadeOut(300);

    $("#pilihanKegiatan").val(String(id));

    $("html, body").animate({
        scrollTop: $("#pendaftaran").offset().top - 70
    }, 600);

});
