const destination = new URL('/sh-digital-studio/', location.origin);
const status = document.querySelector('[role="status"]');

function decode(value) {
  return Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), char => char.charCodeAt(0));
}

function encode(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

async function openStudio(fragment) {
  if (!fragment) return;
  if (!/^[A-Za-z0-9_-]{22}$/.test(fragment)) throw Error();
  const bytes = decode(fragment);
  if (encode(bytes) !== fragment) throw Error();
  status.textContent = '작업실을 여는 중입니다…';
  const response = await fetch('./share.json');
  if (!response.ok) throw Error();
  const { iv, ciphertext } = await response.json();
  const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({
    name: 'AES-GCM', iv: decode(iv), additionalData: new TextEncoder().encode(destination.pathname)
  }, key, decode(ciphertext));
  destination.hash = 'k=' + encode(new Uint8Array(plain));
  location.replace(destination.href);
}

openStudio(location.hash.slice(1)).catch(() => {
  status.textContent = '작업실을 열 수 없어요. 받은 링크 전체를 다시 열어 주세요.';
});
