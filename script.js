document.addEventListener("DOMContentLoaded", () => {
  const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
  const buat = (html) => {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstChild;
  };

  const wadahToast = buat('<div class="toast-container position-fixed bottom-0 end-0 p-3"></div>');
  document.body.appendChild(wadahToast);

  function tampilToast(pesan, warna = "success") {
    const el = buat(
      `<div class="toast align-items-center text-bg-${warna} border-0" role="alert">
         <div class="d-flex">
           <div class="toast-body">${pesan}</div>
           <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
         </div>
       </div>`
    );
    wadahToast.appendChild(el);
    el.addEventListener("hidden.bs.toast", () => el.remove());
    new bootstrap.Toast(el, { delay: 2500 }).show();
  }

  const menu = document.querySelector("#menuUtama .navbar-nav");
  menu.classList.add("align-items-lg-center");
  menu.append(
    buat(`<li class="nav-item ms-lg-2 my-1 my-lg-0">
            <button id="btnKeranjang" class="btn btn-sm btn-warning">🛒 Keranjang
              <span id="jumlahKeranjang" class="badge text-bg-danger">0</span>
            </button></li>`),
    buat(`<li class="nav-item ms-lg-2 my-1 my-lg-0">
            <button id="btnTema" class="btn btn-sm btn-outline-warning"></button></li>`)
  );

  document.getElementById("btnKeranjang").closest("li").after(
    buat(`<li class="nav-item ms-lg-2 my-1 my-lg-0">
            <button id="btnRiwayat" class="btn btn-sm btn-outline-light">📨 Pesan
              <span id="jumlahRiwayat" class="badge text-bg-secondary">0</span>
            </button></li>`)
  );

  const btnTema = document.getElementById("btnTema");

  function setTema(tema) {
    document.documentElement.setAttribute("data-bs-theme", tema);
    btnTema.textContent = tema === "dark" ? "☀️ Terang" : "🌙 Gelap";
    localStorage.setItem("tema", tema);
  }

  setTema(localStorage.getItem("tema") || "light");

  btnTema.addEventListener("click", () => {
    const sekarang = document.documentElement.getAttribute("data-bs-theme");
    setTema(sekarang === "dark" ? "light" : "dark");
  });

  
  const barisProduk = document.querySelector("#produk .row");

  barisProduk.before(
    buat(`<div class="row justify-content-center mb-4">
            <div class="col-md-6">
              <input type="search" id="cariProduk" class="form-control form-control-lg"
                     placeholder="🔍 Cari produk...">
            </div></div>`)
  );
  const infoKosong = buat('<p id="infoKosong" class="text-center text-muted mt-4 d-none">Produk tidak ditemukan.</p>');
  barisProduk.after(infoKosong);

  document.getElementById("cariProduk").addEventListener("input", (e) => {
    const kata = e.target.value.toLowerCase().trim();
    let ditemukan = 0;

    barisProduk.querySelectorAll(":scope > .col").forEach((kolom) => {
      const teks =
        kolom.querySelector(".card-title").textContent +
        " " +
        kolom.querySelector(".card-text").textContent;
      const cocok = teks.toLowerCase().includes(kata);
      kolom.classList.toggle("d-none", !cocok);
      if (cocok) ditemukan++;
    });

    infoKosong.classList.toggle("d-none", ditemukan > 0);
  });

  
  const keranjang = {};
  const pesan = document.getElementById("pesan");

  const modalEl = buat(
    `<div class="modal fade" id="modalKeranjang" tabindex="-1">
       <div class="modal-dialog modal-dialog-centered">
         <div class="modal-content">
           <div class="modal-header">
             <h5 class="modal-title">🛒 Keranjang Belanja</h5>
             <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
           </div>
           <div class="modal-body" id="isiKeranjang"></div>
           <div class="modal-footer">
             <button type="button" id="btnKosongkan" class="btn btn-outline-danger">Kosongkan</button>
             <button type="button" id="btnCheckout" class="btn btn-primary">Checkout</button>
           </div>
         </div>
       </div>
     </div>`
  );
  document.body.appendChild(modalEl);
  const modalKeranjang = new bootstrap.Modal(modalEl);

  function renderKeranjang() {
    const daftar = Object.entries(keranjang);
    const totalQty = daftar.reduce((a, [, i]) => a + i.qty, 0);
    const totalHarga = daftar.reduce((a, [, i]) => a + i.qty * i.harga, 0);

    document.getElementById("jumlahKeranjang").textContent = totalQty;

    document.getElementById("isiKeranjang").innerHTML = daftar.length
      ? '<ul class="list-group">' +
        daftar
          .map(
            ([nama, i]) =>
              `<li class="list-group-item d-flex justify-content-between">
                 <span>${nama} × ${i.qty}</span><strong>${rupiah(i.qty * i.harga)}</strong>
               </li>`
          )
          .join("") +
        `</ul><p class="text-end fw-bold fs-5 mt-3 mb-0">Total: ${rupiah(totalHarga)}</p>`
      : '<p class="text-center text-muted my-3">Keranjang masih kosong.</p>';

    pesan.value = daftar.length
      ? "Saya ingin memesan:\n" +
        daftar.map(([n, i]) => `- ${n} x${i.qty} (${rupiah(i.qty * i.harga)})`).join("\n") +
        `\nTotal: ${rupiah(totalHarga)}`
      : "";
  }

  function tambahKeKeranjang(kartu) {
    const nama = kartu.querySelector(".card-title").textContent;
    const harga = parseInt(kartu.querySelector(".harga").textContent.replace(/\D/g, ""), 10);

    if (!keranjang[nama]) keranjang[nama] = { harga, qty: 0 };
    keranjang[nama].qty++;

    renderKeranjang();
    tampilToast(`${nama} ditambahkan ke keranjang`);
  }

  document.querySelectorAll("#produk .card-footer a").forEach((tombolBeli) => {
    const kartu = tombolBeli.closest(".card");

    const tombolKeranjang = buat('<button type="button" class="btn btn-outline-primary w-100 mb-2">🛒 Tambah ke Keranjang</button>');
    tombolBeli.before(tombolKeranjang);

    tombolKeranjang.addEventListener("click", () => tambahKeKeranjang(kartu));
    tombolBeli.addEventListener("click", () => tambahKeKeranjang(kartu));
  });

  document.getElementById("btnKeranjang").addEventListener("click", () => modalKeranjang.show());

  document.getElementById("btnKosongkan").addEventListener("click", () => {
    if (confirm("Kosongkan semua isi keranjang?")) {
      Object.keys(keranjang).forEach((k) => delete keranjang[k]);
      renderKeranjang();
    }
  });

  document.getElementById("btnCheckout").addEventListener("click", () => {
    if (Object.keys(keranjang).length === 0) {
      tampilToast("Keranjang masih kosong", "warning");
      return;
    }
    modalEl.addEventListener("hidden.bs.modal", () => (location.hash = "#kontak"), { once: true });
    modalKeranjang.hide();
  });

  renderKeranjang();

  
  const form = document.querySelector("#kontak form");
  const inputNama = document.getElementById("nama");
  const inputEmail = document.getElementById("email");
  form.noValidate = true;

  [inputNama, inputEmail, pesan].forEach((el) =>
    el.insertAdjacentHTML("afterend", '<div class="invalid-feedback"></div>')
  );

  function cek(input, valid, pesanError) {
    input.classList.toggle("is-invalid", !valid);
    input.classList.toggle("is-valid", valid);
    input.nextElementSibling.textContent = pesanError;
    return valid;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const ok1 = cek(inputNama, inputNama.value.trim().length >= 3, "Nama minimal 3 karakter.");
    const ok2 = cek(inputEmail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputEmail.value.trim()), "Format email tidak valid.");
    const ok3 = cek(pesan, pesan.value.trim().length >= 10, "Pesan minimal 10 karakter.");

    if (!(ok1 && ok2 && ok3)) {
      tampilToast("Periksa kembali isian formulir.", "danger");
      return;
    }

    if (!confirm(`Kirim pesan sebagai ${inputNama.value.trim()}?`)) return;

    simpanPesan({
      nama: inputNama.value.trim(),
      email: inputEmail.value.trim(),
      pesan: pesan.value.trim(),
      waktu: new Date().toLocaleString("id-ID"),
    });

    form.reset();
    form.querySelectorAll(".is-valid, .is-invalid").forEach((el) => el.classList.remove("is-valid", "is-invalid"));
    Object.keys(keranjang).forEach((k) => delete keranjang[k]);
    renderKeranjang();
    tampilToast("Pesan berhasil dikirim! Lihat di tombol 📨 Pesan 🙏");
  });

  const KUNCI = "riwayatPesan";

  function ambilRiwayat() {
    try {
      return JSON.parse(localStorage.getItem(KUNCI)) || [];
    } catch {
      return [];
    }
  }

  const modalRiwayatEl = buat(
    `<div class="modal fade" id="modalRiwayat" tabindex="-1">
       <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
         <div class="modal-content">
           <div class="modal-header">
             <h5 class="modal-title">📨 Pesan Terkirim</h5>
             <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
           </div>
           <div class="modal-body" id="isiRiwayat"></div>
           <div class="modal-footer">
             <button type="button" id="btnHapusRiwayat" class="btn btn-outline-danger">Hapus Semua</button>
           </div>
         </div>
       </div>
     </div>`
  );
  document.body.appendChild(modalRiwayatEl);
  const modalRiwayat = new bootstrap.Modal(modalRiwayatEl);

  function renderRiwayat() {
    const data = ambilRiwayat();
    const isi = document.getElementById("isiRiwayat");
    document.getElementById("jumlahRiwayat").textContent = data.length;
    isi.innerHTML = "";

    if (data.length === 0) {
      isi.innerHTML = '<p class="text-center text-muted my-3">Belum ada pesan terkirim.</p>';
      return;
    }

    data.slice().reverse().forEach((m) => {
      const item = buat('<div class="border rounded p-3 mb-3"><h6 class="mb-0"></h6><small class="text-muted d-block mb-2"></small><p class="mb-0" style="white-space: pre-line;"></p></div>');
      item.querySelector("h6").textContent = m.nama;
      item.querySelector("small").textContent = `${m.email} • ${m.waktu}`;
      item.querySelector("p").textContent = m.pesan;
      isi.appendChild(item);
    });
  }

  function simpanPesan(m) {
    const data = ambilRiwayat();
    data.push(m);
    localStorage.setItem(KUNCI, JSON.stringify(data));
    renderRiwayat();
  }

  document.getElementById("btnRiwayat").addEventListener("click", () => {
    renderRiwayat();
    modalRiwayat.show();
  });

  document.getElementById("btnHapusRiwayat").addEventListener("click", () => {
    if (confirm("Hapus semua pesan terkirim?")) {
      localStorage.removeItem(KUNCI);
      renderRiwayat();
    }
  });

  renderRiwayat();
});