# DD Shoppingmall MVP

비회원 주문형 쇼핑몰 MVP입니다. 처음 버전은 회원가입 없이 이름, 연락처, 주소, 상품, 수량, 주문상태를 저장합니다.

## 구현 범위

- 메인 페이지 및 상품 목록: `index.html`
- 상품 상세: `product.html`
- 장바구니: `cart.html`
- 주문서 작성 및 결제 전 주문 저장: `checkout.html`
- 관리자 상품 등록 및 주문 목록 확인: `admin.html`

## 저장 방식

`js/firebase-config.js`에 실제 Firebase 설정을 넣으면 Firestore의 `products`, `orders` 컬렉션을 사용합니다.
설정값이 `YOUR_`로 남아 있으면 브라우저 `localStorage`에 데모 데이터를 저장합니다.

## 실행

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

브라우저에서 `http://127.0.0.1:8000`으로 접속합니다.

## Firestore 데이터

`products`

```json
{
  "name": "린넨 커튼",
  "category": "fabric",
  "categoryLabel": "패브릭",
  "price": 48000,
  "stock": 15,
  "imageUrl": "https://...",
  "description": "상품 설명",
  "createdAt": "Timestamp"
}
```

`orders`

```json
{
  "name": "홍길동",
  "phone": "010-0000-0000",
  "email": "user@example.com",
  "recipient": "홍길동",
  "postcode": "06234",
  "address1": "서울시 ...",
  "address2": "101호",
  "deliveryNote": "문 앞에 놓아 주세요",
  "payment": "bank",
  "items": [],
  "subtotal": 48000,
  "shipping": 3000,
  "total": 51000,
  "status": "주문접수",
  "createdAt": "Timestamp"
}
```

## 다음 단계

- Firebase Storage 이미지 업로드
- 관리자 로그인
- Firestore 보안 규칙
- 결제 PG 연동(Toss Payments 또는 PortOne)
