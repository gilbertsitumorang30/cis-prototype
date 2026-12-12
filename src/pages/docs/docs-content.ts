// Page bodies for the CIS Web prototype documentation.
// Each page is short enough to scan; shared shell lives in DocsLayout.

export const overviewBody = `<section class="doc-section" id="overview">
      <div class="section-head">
        <div class="section-num">01</div>
        <h2>Ringkasan</h2>
      </div>

      <p>
        Prototype ini memodelkan alur kerja <b>Job Survey</b> untuk TCSE:
        CS membuat job dari permintaan client, menugaskan surveyor per tank,
        surveyor mengisi hasil survei, lalu CS/Direktur mereview dan
        menyetujui hasil sebelum sertifikat dinyatakan terbit.
      </p>
      <p>
        Dokumentasi ini mencakup dua modul: <b>Job Survey</b> dan
        <b>Photo Gallery</b>. Photo Gallery digunakan untuk menelusuri kembali
        bukti foto dari setiap job dan container.
      </p>

    </section>

<section class="doc-section" id="flow">
      <div class="section-head">
        <div class="section-num">02</div>
        <h2>Alur operasional</h2>
      </div>

      <p>
        Alur inti prototype mengikuti urutan berikut. Satu job bisa berisi
        banyak tank, dan setiap tank punya hasil survei sendiri.
      </p>

      <p class="small muted">
        <b>Batas sistem:</b> langkah 1 terjadi di luar CIS Web. Langkah 2–3
        dan 5 dilakukan di CIS Web; langkah 4 dilakukan di CIS Mobile.
      </p>

      <div class="flow-legend">
        <span><i class="legend-dot outside"></i> Di luar CIS Web</span>
        <span><i class="legend-dot web"></i> CIS Web</span>
        <span><i class="legend-dot mobile"></i> CIS Mobile</span>
      </div>

      <div class="flow">
        <div class="flow-step outside">
          <div class="no">1</div>
          <b>Client request</b>
          <span>Email/WA berisi nomor tank, lokasi, tanggal, dan pickup date.</span>
          <span class="flow-scope">Di luar CIS Web</span>
        </div>
        <div class="flow-step web">
          <div class="no">2</div>
          <b>Create job</b>
          <span>CS memetakan permintaan menjadi job dan daftar unit.</span>
          <span class="flow-scope">CIS Web</span>
        </div>
        <div class="flow-step web">
          <div class="no">3</div>
          <b>Assign</b>
          <span>CS memilih surveyor per tank. Bisa dibagi ke beberapa orang.</span>
          <span class="flow-scope">CIS Web</span>
        </div>
        <div class="flow-step mobile">
          <div class="no">4</div>
          <b>Survey</b>
          <span>Surveyor mengisi checklist, foto, seal, dan remarks.</span>
          <span class="flow-scope">CIS Mobile</span>
        </div>
        <div class="flow-step web">
          <div class="no">5</div>
          <b>Review</b>
          <span>CS approve atau minta revisi. Semua approved berarti selesai.</span>
          <span class="flow-scope">CIS Web</span>
        </div>
      </div>

      <p class="small muted">
        Client tidak memiliki akses ke CIS Web. Permintaan masuk lewat
        email/WhatsApp, lalu CS memetakannya menjadi job. Bukti foto dari
        setiap unit dapat dilihat kembali di modul Photo Gallery.
      </p>

      <h3>Status yang dilewati</h3>
      <div class="tree">
        <div class="root">
          <b>Job lifecycle</b>
          <span class="badge">Satu job, banyak unit</span>
        </div>
        <ul>
          <li>
            <div class="unit-line">
              <b>Draft</b>
              <span>Job dibuat, belum ada surveyor</span>
            </div>
          </li>
          <li>
            <div class="unit-line">
              <b>Assigned</b>
              <span>Minimal satu unit punya surveyor</span>
            </div>
          </li>
          <li>
            <div class="unit-line">
              <b>In Progress</b>
              <span>Ada unit yang sudah mulai/selesai disurvei</span>
            </div>
          </li>
          <li>
            <div class="unit-line">
              <b>Needs Review</b>
              <span>Semua unit sudah submit, menunggu keputusan CS</span>
            </div>
          </li>
          <li>
            <div class="unit-line">
              <b>Completed</b>
              <span>Semua unit approved; sertifikat dinyatakan terbit</span>
            </div>
          </li>
        </ul>
      </div>
    </section>

<section class="doc-section" id="roles">
      <div class="section-head">
        <div class="section-num">03</div>
        <h2>Peran</h2>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Peran</th>
              <th>Tanggung jawab</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <span class="role-label">
                  <b>Client</b>
                  <span class="role-scope">Di luar CIS Web</span>
                </span>
              </td>
              <td>Meminta survei lewat email/WhatsApp, memberi nomor tank, lokasi, dan tanggal. Permintaan ini diproses CS menjadi job di CIS Web.</td>
            </tr>
            <tr><td><b>CS / Direktur</b></td><td>Create job, assign surveyor, review hasil, approve/revisi, menerbitkan sertifikat, dan menelusuri bukti foto di Photo Gallery.</td></tr>
            <tr><td><b>Surveyor</b></td><td>Menerima tugas, mengisi checklist, foto/video, seal, dan remarks.</td></tr>
          </tbody>
        </table>
      </div>
    </section>`;

export const jobSurveyBody = `<section class="doc-section" id="services">
      <div class="section-head">
        <div class="section-num">01</div>
        <h2>Layanan &amp; aturan company</h2>
      </div>

      <p>
        Service ditentukan di level <b>job</b>, bukan per tank. Form survei
        tetap dimuat per tank, mengikuti service job tersebut.
      </p>

      <div class="grid-3">
        <div class="card">
          <h4>CLC</h4>
          <p>Survei kebersihan ISO Tank. Output: Cleanliness Certificate.</p>
        </div>
        <div class="card">
          <h4>ONH</h4>
          <p>Survei kelayakan GP Container. Output: On-Hire Survey Report.</p>
        </div>
        <div class="card">
          <h4>ONH + CSC</h4>
          <p>ONH sekaligus inspeksi CSC. Output: ONH Report + CSC Certificate.</p>
        </div>
      </div>

      <h3>Matriks company</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>CLC</th>
              <th>ONH</th>
              <th>ONH + CSC</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b>TCSE</b></td>
              <td>Ya</td>
              <td>Ya</td>
              <td>Ya</td>
            </tr>
            <tr>
              <td><b>TCSE SG</b></td>
              <td>Ya</td>
              <td>Tidak</td>
              <td>Tidak</td>
            </tr>
            <tr>
              <td><b>TSI</b></td>
              <td>Ya</td>
              <td>Tidak</td>
              <td>Tidak</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Tipe equipment per service</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Pilihan tipe</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b>CLC</b></td>
              <td>UN Portable Tank, IMO Portable Tank, Swap Body Tank, IBC Tank, Road-Tanker, Offshore Portable Tank, Offshore Vertical Portable Tank, SBC Tank</td>
            </tr>
            <tr>
              <td><b>ONH / ONH + CSC</b></td>
              <td>22G1, 42G1, 45G1, 22RF, 42RF, 45RF, 22OT</td>
            </tr>
          </tbody>
        </table>
      </div>

    </section>

<section class="doc-section" id="job-unit">
      <div class="section-head">
        <div class="section-num">02</div>
        <h2>Job vs unit</h2>
      </div>

      <p>
        <b>Job</b> adalah wadah permintaan client. <b>Unit</b> adalah tank
        atau container yang benar-benar diperiksa. Satu job bisa berisi
        banyak unit dan boleh dibagi ke beberapa surveyor.
      </p>

      <div class="tree">
        <div class="root">
          <b>Job #ORD-2026-0142</b>
          <span class="badge blue">6 unit · 3 surveyor</span>
        </div>
        <ul>
          <li>
            <div class="unit-line">
              <b>BWIU 000177 0</b>
              <span>Surveyor A · Completed · CLC ID-JKT/T20264179</span>
            </div>
          </li>
          <li>
            <div class="unit-line">
              <b>BWIU 000178 1</b>
              <span>Surveyor A · Completed · CLC ID-JKT/T20264180</span>
            </div>
          </li>
          <li>
            <div class="unit-line">
              <b>RTMU 259022 8</b>
              <span>Surveyor B · Needs Review</span>
            </div>
          </li>
          <li>
            <div class="unit-line">
              <b>RMCU 094058 2</b>
              <span>Surveyor C · Completed · CLC ID-JKT/T20264181</span>
            </div>
          </li>
        </ul>
      </div>

      <div class="callout info">
        <div>
          <b>Penting:</b> Equipment Number adalah nomor unit fisik yang
          menempel pada tank/container. Contoh:
          <code>BWIU 000177 0</code>.
        </div>
      </div>
    </section>

<section class="doc-section" id="create-job">
      <div class="section-head">
        <div class="section-num">03</div>
        <h2>Create job: field reference</h2>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Wajib</th>
              <th>Catatan</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><b>Company</b></td><td>Ya</td><td>Menentukan service yang tersedia.</td></tr>
            <tr><td><b>Service</b></td><td>Ya</td><td>CLC, ONH, atau ONH + CSC.</td></tr>
            <tr><td><b>Client</b></td><td>Ya</td><td>Dropdown client yang sudah ada.</td></tr>
            <tr><td><b>Order no</b></td><td>Tidak</td><td>Jika kosong, dibuat otomatis dengan format <code>ORD-YYYY-0001</code>.</td></tr>
            <tr><td><b>Order date</b></td><td>Ya</td><td>Default hari ini.</td></tr>
            <tr><td><b>Depot</b></td><td>Ya</td><td>Place of Inspection.</td></tr>
            <tr><td><b>Survey date</b></td><td>Ya</td><td>Tanggal survei yang diminta.</td></tr>
            <tr><td><b>Plan pick-up</b></td><td>Tidak</td><td>Saat ini masih level job; nanti dipindahkan ke level tank.</td></tr>
            <tr><td><b>Notes</b></td><td>Tidak</td><td>Instruksi tambahan untuk surveyor.</td></tr>
            <tr><td><b>Unit number</b></td><td>Ya</td><td>Minimal satu tank/container.</td></tr>
            <tr><td><b>Equipment type</b></td><td>Ya</td><td>Pilihan mengikuti service.</td></tr>
            <tr><td><b>Surveyor</b></td><td>Tidak</td><td>Boleh dikosongkan; job masuk Draft.</td></tr>
          </tbody>
        </table>
      </div>

      <h3>Format nomor job</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Service / Company</th>
              <th>Format</th>
              <th>Contoh</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>CLC TCSE</td><td>KodeKota/T Tahun + 4 digit</td><td><code>ID-JKT/T20264310</code></td></tr>
            <tr><td>CLC TSI</td><td>KodeKota/TSI Tahun + 3 digit</td><td><code>ID-JKT/TSI2026705</code></td></tr>
            <tr><td>CLC TCSE SG</td><td>SG-KodeKota/T Tahun + 4 digit</td><td><code>SG-IDJKT/T20264310</code></td></tr>
            <tr><td>ONH</td><td>KodeKota/T/C-ONH Tahun + 4 digit</td><td><code>ID-BLW/T/C-ONH20262622</code></td></tr>
            <tr><td>CSC</td><td>KodeKota/CSC Tahun + 4 digit</td><td><code>IDBLW/CSC20262414</code></td></tr>
          </tbody>
        </table>
      </div>

      <div class="callout warn">
        <div>
          <b>Belum ada di form:</b> City/Country otomatis, pickup date per
          tank, Last Cargo, 2nd/3rd Last Cargo, Prior Case, tambah client,
          tambah depot, dan jejak email/attachment.
        </div>
      </div>
    </section>

<section class="doc-section" id="assign-review">
      <div class="section-head">
        <div class="section-num">04</div>
        <h2>Assign &amp; review</h2>
      </div>

      <h3>Assign surveyor</h3>
      <ul>
        <li>Assign dilakukan <b>per unit</b>, bukan per job.</li>
        <li>Satu job boleh dibagi ke beberapa surveyor.</li>
        <li>Unit yang sudah punya surveyor terkunci di dialog assign.</li>
        <li>Jika belum ada surveyor, job tetap bisa dibuat dan masuk Draft.</li>
      </ul>

      <h3>Review hasil</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Aksi</th>
              <th>Efek</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><b>Approve unit</b></td><td>Unit ditandai approved. Jika semua unit approved, job menjadi Completed.</td></tr>
            <tr><td><b>Request revision</b></td><td>Unit dikembalikan ke surveyor dengan catatan revisi.</td></tr>
            <tr><td><b>Mark resubmitted</b></td><td>Unit masuk kembali ke antrean review.</td></tr>
          </tbody>
        </table>
      </div>

      <h3>Checklist review CS</h3>
      <ul class="checklist">
        <li>Nomor tank benar.</li>
        <li>Data teknis lengkap.</li>
        <li>Checklist exterior/interior/valves konsisten dengan remarks.</li>
        <li>Foto cukup dan watermark terlihat.</li>
        <li>Tiga nomor seal terisi.</li>
        <li>Tare = MGW − Payload.</li>
        <li>Pitting/discoloration tercatat.</li>
        <li>Signature surveyor ada.</li>
      </ul>
    </section>

<section class="doc-section" id="status">
      <div class="section-head">
        <div class="section-num">05</div>
        <h2>Status</h2>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>Kapan terjadi</th>
              <th>Aksi berikutnya</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="status draft">Draft</span></td>
              <td>Job dibuat, belum ada surveyor.</td>
              <td>Assign surveyor.</td>
            </tr>
            <tr>
              <td><span class="status assigned">Assigned</span></td>
              <td>Minimal satu unit sudah punya surveyor.</td>
              <td>Surveyor mulai survei.</td>
            </tr>
            <tr>
              <td><span class="status progress">In Progress</span></td>
              <td>Ada unit yang sudah mulai/selesai disurvei.</td>
              <td>Lengkapi unit lain, lalu submit.</td>
            </tr>
            <tr>
              <td><span class="status review">Needs Review</span></td>
              <td>Semua unit sudah submit.</td>
              <td>Approve atau request revision.</td>
            </tr>
            <tr>
              <td><span class="status done">Completed</span></td>
              <td>Semua unit approved.</td>
              <td>Sertifikat dinyatakan terbit.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="small muted">
        Status job diturunkan dari data unit. Status tidak diubah manual.
      </p>
    </section>`;

export const jobSurveyDataBody = `<section class="doc-section" id="job-fields">
      <div class="section-head">
        <div class="section-num">01</div>
        <h2>Data job</h2>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><b>Job reference</b></td><td>Nomor job. Format mengikuti service/company, misalnya <code>ID-JKT/T20264310</code>.</td></tr>
            <tr><td><b>Company</b></td><td>TCSE, TCSE SG, atau TSI.</td></tr>
            <tr><td><b>Order No</b></td><td>Nomor order internal. Otomatis dibuat jika kosong.</td></tr>
            <tr><td><b>Order Date</b></td><td>Tanggal order.</td></tr>
            <tr><td><b>Client</b></td><td>Nama client.</td></tr>
            <tr><td><b>Service</b></td><td>CLC, ONH, CSC, ONH + CSC, atau Testing.</td></tr>
            <tr><td><b>Depot</b></td><td>Place of Inspection.</td></tr>
            <tr><td><b>City</b></td><td>Kota pemeriksaan, mengikuti depot.</td></tr>
            <tr><td><b>Jumlah unit</b></td><td>Jumlah tank/container dalam job.</td></tr>
            <tr><td><b>Unit selesai</b></td><td>Jumlah unit yang sudah disurvei.</td></tr>
            <tr><td><b>Tanggal survei</b></td><td>Tanggal survei yang diminta.</td></tr>
            <tr><td><b>Surveyor</b></td><td>Ringkasan surveyor jika hanya satu orang.</td></tr>
            <tr><td><b>Status</b></td><td>Status job.</td></tr>
            <tr><td><b>Notes</b></td><td>Catatan tambahan untuk surveyor.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

<section class="doc-section" id="unit-fields">
      <div class="section-head">
        <div class="section-num">02</div>
        <h2>Data unit</h2>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><b>Equipment Number</b></td><td>Nomor unit fisik tank/container. Contoh: <code>BWIU 000177 0</code>.</td></tr>
            <tr><td><b>Tipe equipment</b></td><td>Contoh: <code>UN Portable Tank</code> atau <code>22G1</code>.</td></tr>
            <tr><td><b>Surveyor</b></td><td>Surveyor yang ditugaskan. Boleh kosong saat create.</td></tr>
            <tr><td><b>Waktu surveyor menerima tugas</b></td><td>Waktu surveyor mulai memegang unit. Bukan approval CS.</td></tr>
            <tr><td><b>Waktu reviewer menyetujui</b></td><td>Waktu CS/Direktur menyetujui hasil unit.</td></tr>
            <tr><td><b>Catatan revisi</b></td><td>Catatan dari reviewer jika unit dikembalikan.</td></tr>
            <tr><td><b>Waktu revisi diminta</b></td><td>Waktu unit dikembalikan untuk diperbaiki.</td></tr>
          </tbody>
        </table>
      </div>

    </section>

<section class="doc-section" id="inspection-data">
      <div class="section-head">
        <div class="section-num">03</div>
        <h2>Data inspeksi</h2>
      </div>

      <p>
        Untuk CLC TCSE, hasil inspeksi ditampilkan dalam lima kelompok.
        Data yang ditampilkan mencakup:
      </p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Kelompok</th>
              <th>Isi</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b>Equipment data</b></td>
              <td>CSC Approval No, Date of Manufacture, Last Test, Max Gross Weight, Payload, Tare, Capacity.</td>
            </tr>
            <tr>
              <td><b>Exterior</b></td>
              <td>4 item: Frame/Tank/Walkways, Manlid &amp; Valve Compartment, Serial Numbers &amp; Statutory Markings, Cargo Labels Removed.</td>
            </tr>
            <tr>
              <td><b>Interior</b></td>
              <td>5 item TCSE: Free from odor, Clean &amp; free from cargo, Dry, Pitting, Discoloration.</td>
            </tr>
            <tr>
              <td><b>Valves / fittings</b></td>
              <td>9 item: Valves, Steam Heating Pipeline, Syphon Tubes, Spillage Drain, Bottom Outlet, Manlid Gasket, Steam Clean, Steam Tube Leak Check, Gas Free Permit.</td>
            </tr>
            <tr>
              <td><b>Seals &amp; remarks</b></td>
              <td>Manlid seal, Airline seal, Bottom seal, Remarks, Next Cargo.</td>
            </tr>
            <tr>
              <td><b>Photos</b></td>
              <td>Galeri foto per unit.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Arti hasil checklist</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nilai</th>
              <th>Arti</th>
              <th>Dampak</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>YES</code></td><td>Sesuai / bersih / aman.</td><td>Tidak ada temuan.</td></tr>
            <tr><td><code>NO</code></td><td>Tidak sesuai / ada masalah.</td><td>Perlu remarks; item tertentu dapat menyebabkan postpone.</td></tr>
            <tr><td><code>FIT</code></td><td>Layak (varian TSI).</td><td>Lolos.</td></tr>
            <tr><td><code>UNFIT</code></td><td>Tidak layak (varian TSI).</td><td>Perlu remarks / postpone sesuai item.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="callout danger">
        <div>
          <b>Khusus TCSE:</b> Pitting dan Discoloration memakai arti
          terbalik. <code>YES</code> berarti ada pitting/discoloration dan
          harus dicatat di remarks. Bukan berarti aman.
        </div>
      </div>
    </section>`;

export const galleryBody = `<section class="doc-section" id="gallery-overview">
      <div class="section-head">
        <div class="section-num">01</div>
        <h2>Ringkasan galeri</h2>
      </div>

      <p>
        Photo Gallery adalah modul untuk menelusuri bukti foto hasil survei
        berdasarkan job dan container. Foto dikelompokkan agar mudah dicari,
        diperiksa, dan diunduh.
      </p>

      <div class="grid-2">
        <div class="card">
          <h4>Fungsi utama</h4>
          <p>Melihat, mencari, memfilter, memperbesar, dan mengunduh foto survei.</p>
        </div>
        <div class="card">
          <h4>Hubungan dengan Job Survey</h4>
          <p>Satu job bisa berisi banyak container; setiap container bisa memiliki banyak foto.</p>
        </div>
      </div>

      <h3>Kategori foto</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Kategori</th>
              <th>Isi</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><b>Exterior</b></td><td>Foto bagian luar tank atau container.</td></tr>
            <tr><td><b>Interior</b></td><td>Foto bagian dalam tank atau container.</td></tr>
            <tr><td><b>Valves</b></td><td>Foto valve dan fitting.</td></tr>
            <tr><td><b>Damage</b></td><td>Foto temuan kerusakan.</td></tr>
            <tr><td><b>Seals</b></td><td>Foto segel.</td></tr>
            <tr><td><b>Underside</b></td><td>Foto bagian bawah container untuk ONH/CSC.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

<section class="doc-section" id="gallery-flow">
      <div class="section-head">
        <div class="section-num">02</div>
        <h2>Cara kerja Photo Gallery</h2>
      </div>

      <p>Alur penggunaan Photo Gallery:</p>
      <ol>
        <li>Buka menu <b>Photo Gallery</b>.</li>
        <li>Pilih filter kategori dan client, atau gunakan pencarian.</li>
        <li>Lihat grup foto per job, lalu per container.</li>
        <li>Klik foto untuk membuka preview besar.</li>
        <li>Gunakan tombol panah atau keyboard untuk berpindah foto.</li>
        <li>Unduh satu foto, seluruh foto unit, atau seluruh foto job.</li>
      </ol>

      <h3>Susunan tampilan</h3>
      <ul>
        <li><b>Grup job</b> — nomor job, client, lokasi, tanggal survei, dan surveyor.</li>
        <li><b>Grup unit</b> — Equipment Number dan jumlah foto.</li>
        <li><b>Grid foto</b> — maksimal 4 foto preview per unit; sisanya ditandai “+N more”.</li>
        <li><b>Preview foto</b> — foto besar beserta informasi foto.</li>
      </ul>

      <h3>Perilaku halaman</h3>
      <ul>
        <li>Job terbaru ditampilkan lebih dulu berdasarkan tanggal survei.</li>
        <li>Filter dan pencarian langsung memperbarui hasil.</li>
        <li>Halaman menampilkan 6 job per muat; gunakan <b>Load more</b> untuk melihat sisanya.</li>
        <li>Ada tampilan loading, hasil kosong, dan tombol coba lagi jika gagal memuat.</li>
      </ul>
    </section>

<section class="doc-section" id="gallery-data">
      <div class="section-head">
        <div class="section-num">03</div>
        <h2>Data foto</h2>
      </div>

      <p>Setiap foto membawa informasi berikut:</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><b>Foto</b></td><td>Gambar ukuran penuh untuk preview.</td></tr>
            <tr><td><b>Thumbnail</b></td><td>Versi kecil untuk grid galeri.</td></tr>
            <tr><td><b>Equipment Number</b></td><td>Nomor unit tank/container.</td></tr>
            <tr><td><b>Job reference</b></td><td>Nomor job asal foto.</td></tr>
            <tr><td><b>Client</b></td><td>Nama client pemilik job.</td></tr>
            <tr><td><b>Kategori</b></td><td>Exterior, Interior, Valves, Damage, Seals, atau Underside.</td></tr>
            <tr><td><b>Surveyor</b></td><td>Surveyor yang mengambil atau mengunggah foto.</td></tr>
            <tr><td><b>Waktu foto diambil</b></td><td>Tanggal dan waktu foto diambil.</td></tr>
            <tr><td><b>Tanggal survei</b></td><td>Tanggal survei job terkait.</td></tr>
            <tr><td><b>Lokasi</b></td><td>Kota dan negara tempat survei dilakukan.</td></tr>
            <tr><td><b>Caption</b></td><td>Keterangan singkat isi foto.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

<section class="doc-section" id="gallery-filter">
      <div class="section-head">
        <div class="section-num">04</div>
        <h2>Filter, preview, dan unduh</h2>
      </div>

      <h3>Filter</h3>
      <ul>
        <li><b>Kategori</b> — All, Exterior, Interior, Valves, Damage, Seals, Underside.</li>
        <li><b>Client</b> — All atau client tertentu.</li>
        <li><b>Pencarian</b> — mencakup Equipment Number, job reference, client, surveyor, kategori, dan caption.</li>
        <li><b>Clear filters</b> — mengembalikan tampilan ke semua foto.</li>
      </ul>

      <h3>Preview foto</h3>
      <ul>
        <li>Klik foto untuk membuka preview besar.</li>
        <li>Informasi yang ditampilkan: kategori, container, job, client, surveyor, lokasi, tanggal survei, dan waktu foto.</li>
        <li>Gunakan tombol previous/next atau tombol panah keyboard untuk berpindah foto.</li>
        <li>Tekan Escape untuk menutup preview.</li>
        <li>Klik gambar untuk melihat ukuran penuh.</li>
      </ul>

      <h3>Unduh</h3>
      <ul>
        <li>Unduh satu foto dari preview.</li>
        <li>Unduh semua foto dalam satu unit.</li>
        <li>Unduh semua foto dalam satu job.</li>
        <li>Nama file mengikuti Equipment Number, kategori, dan ID foto.</li>
        <li>Pada prototype, unduhan dilakukan satu per satu; belum berupa ZIP.</li>
      </ul>
    </section>`;

export const glossaryBody = `<section class="doc-section" id="glossary">
      <div class="section-head">
        <div class="section-num">01</div>
        <h2>Daftar istilah</h2>
      </div>

      <details>
        <summary>CLC</summary>
        <p>Cleanliness Certificate. Sertifikat kebersihan ISO Tank.</p>
      </details>
      <details>
        <summary>ONH</summary>
        <p>On-Hire Survey. Survei kelayakan GP Container sebelum dipakai/disewakan.</p>
      </details>
      <details>
        <summary>CSC</summary>
        <p>CSC Certificate. Sertifikat keselamatan kontainer sesuai standar internasional.</p>
      </details>
      <details>
        <summary>Equipment Number</summary>
        <p>Nomor unik unit fisik tank/container, misalnya <code>BWIU 000177 0</code>.</p>
      </details>
      <details>
        <summary>Depot / Place of Inspection</summary>
        <p>Fasilitas tempat tank disimpan, dibersihkan, diperbaiki, dan diperiksa.</p>
      </details>
      <details>
        <summary>Seal</summary>
        <p>Segel bernomor di Manlid, Airline, dan Bottom sebagai bukti tank tidak dibuka setelah survei.</p>
      </details>
      <details>
        <summary>Postpone</summary>
        <p>Menunda survei karena tank belum siap, kotor, rusak, atau butuh perbaikan.</p>
      </details>
      <details>
        <summary>Prior Case</summary>
        <p>Riwayat masalah unit yang sama di masa lalu. Hanya untuk dilihat.</p>
      </details>
      <details>
        <summary>Release Ref</summary>
        <p>Nomor referensi dari client yang dicantumkan pada sertifikat.</p>
      </details>
      <details>
        <summary>As Is</summary>
        <p>Kondisi apa adanya; depot tidak akan memperbaiki atau membersihkan lagi.</p>
      </details>
      <details>
        <summary>Photo Gallery</summary>
        <p>Modul untuk menelusuri bukti foto berdasarkan job, container, kategori, dan client.</p>
      </details>
      <details>
        <summary>Kategori foto</summary>
        <p>Pengelompokan foto: Exterior, Interior, Valves, Damage, Seals, dan Underside.</p>
      </details>
      <details>
        <summary>Preview / Lightbox</summary>
        <p>Tampilan foto ukuran besar beserta informasi foto dan navigasi antar foto.</p>
      </details>
      <details>
        <summary>Thumbnail</summary>
        <p>Versi kecil foto yang ditampilkan di grid galeri.</p>
      </details>
    </section>`;
