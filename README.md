# Liquid Glass (iOS 26/27 style) - React + Vite

## Chay
    npm install
    npm run dev

Mo link localhost bang Chrome hoac Edge de thay day du khuc xa.
Safari / Firefox chi hien blur + highlight (khong co khuc xa).

## Neu da co project san
Chi can chep de thu muc `src/` va chay:
    npm install framer-motion lucide-react
    npm uninstall liquid-glass-react

## Cau truc src/
- main.jsx         diem vao
- app.jsx / .css   man hinh chat, slider Clear-Tinted, progressive blur
- tabbar.jsx / .css  tab bar kinh, vien chon keo duoc (thau kinh)
- chatinput.jsx / .css  thanh nhap kieu vien thuoc
- GlassLayer.jsx   lop kinh dung chung (SVG displacement + tan sac)
- glassmap.js      tao ban do khuc xa + specular
