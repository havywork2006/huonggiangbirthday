/* =========================================================
   CẤU HÌNH CHUNG: sửa ở đây là đổi trên mọi trang
   ========================================================= */
const CAU_HINH = {
  ten: "Tên Bạn Ấy",          // tên / biệt danh của bạn ấy
  tenMinh: "Tên của bạn",     // tên của bạn (ký cuối thư)
  ngayQuen: "2021-01-01",     // ngày hai đứa bắt đầu chơi với nhau (năm-tháng-ngày)
  ngaySinh: "2026-12-12",     // ngày sinh nhật năm nay (năm-tháng-ngày)
};

const NAM_QUEN = Number(CAU_HINH.ngayQuen.slice(0, 4));
const NAM_NAY = new Date().getFullYear();

/* Đổi "2021-09-15" thành kiểu ngày in trên ảnh film: '21 09 15 */
function ngayIn(ngay) {
  const [n, t, d] = ngay.split("-");
  return `'${n.slice(2)} ${t || "  "} ${d || "  "}`;
}

/* ===== Thanh trên (dải phim) + màn trập + con trỏ + lớp hiệu ứng ===== */
const TRANG = [
  ["index.html", "01", "Bìa"],
  ["hanhtrinh.html", "02", "Hành trình"],
  ["album.html", "03", "Album"],
  ["sotay.html", "04", "Sổ tay"],
  ["loichuc.html", "05", "Lá thư"],
  ["banhkem.html", "06", "Kiểu cuối"],
];
const trangHienTai = location.pathname.split("/").pop() || "index.html";
const viTri = Math.max(0, TRANG.findIndex(t => t[0] === trangHienTai));

document.body.insertAdjacentHTML("afterbegin", `
  <header class="thanh-phim">
    <a class="hieu" href="index.html">MEMORY 400 ♡ ${NAM_QUEN}—${NAM_NAY}</a>
    <nav>${TRANG.map(([href, so, ten]) =>
      `<a href="${href}" class="${href === trangHienTai ? "dang-o" : ""}"><b>${so}</b>${ten}</a>`).join("")}</nav>
    <span class="dem-kieu">FR ${String(viTri + 1).padStart(2, "0")}/${String(TRANG.length).padStart(2, "0")}</span>
  </header>
  <div class="man-trap" id="man-trap"><i></i><i></i></div>
  <div class="chop-sang" id="chop-sang"></div>
  <div class="khung-net" id="khung-net"></div>
  <div class="vien-toi"></div>
  <div class="ro-sang"></div>
`);

/* ===== Điền thông tin vào các chỗ đánh dấu ===== */
const dien = (sel, val) => document.querySelectorAll(sel).forEach(e => e.textContent = val);
dien("[data-ten]", CAU_HINH.ten);
dien("[data-ten-minh]", CAU_HINH.tenMinh);
dien("[data-nam-quen]", NAM_QUEN);
dien("[data-nam-nay]", NAM_NAY);
dien("[data-so-nam]", NAM_NAY - NAM_QUEN);
dien("[data-ngay-sinh]", ngayIn(CAU_HINH.ngaySinh));
document.querySelectorAll("[data-ngay]").forEach(e => e.textContent = ngayIn(e.dataset.ngay));

/* ===== Chuyển trang bằng màn trập ===== */
const manTrap = document.getElementById("man-trap");
document.addEventListener("click", e => {
  const a = e.target.closest("a[href$='.html']");
  if (!a || a.target === "_blank" || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  manTrap.classList.add("dong");
  setTimeout(() => location.href = a.getAttribute("href"), 480);
});
addEventListener("pageshow", e => { if (e.persisted) manTrap.classList.remove("dong"); });

/* Chớp đèn flash */
function chopFlash() {
  const c = document.getElementById("chop-sang");
  c.classList.remove("chop"); void c.offsetWidth; c.classList.add("chop");
}

/* ===== Hiện dần khi cuộn tới ===== */
const quanSat = new IntersectionObserver(ds => {
  ds.forEach(d => {
    if (!d.isIntersecting) return;
    d.target.classList.add("ra");
    quanSat.unobserve(d.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".hien, .trang-anh").forEach(el => quanSat.observe(el));

/* ===== Con trỏ: khung lấy nét ===== */
const khungNet = document.getElementById("khung-net");
let mx = -100, my = -100, cx = -100, cy = -100;
addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; khungNet.style.opacity = 1; });
document.addEventListener("mouseleave", () => khungNet.style.opacity = 0);
(function theo() {
  cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
  khungNet.style.transform = `translate(${cx}px, ${cy}px)`;
  requestAnimationFrame(theo);
})();
document.addEventListener("mouseover", e => {
  khungNet.classList.toggle("to", !!e.target.closest("a, button, [data-bam]"));
});

/* ===== Khung ảnh: có ảnh thì hiện ảnh, chưa có thì hiện khung chờ ===== */
function oAnh(duongDan, chu = "ảnh") {
  return duongDan ? `<img src="${duongDan}" alt="">` : `<div class="trong-anh">${chu}</div>`;
}
