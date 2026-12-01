server_tokens off;
root /usr/share/nginx/html-promo;
index index.html;

add_header X-Content-Type-Options nosniff always;
add_header X-Frame-Options DENY always;
add_header Referrer-Policy strict-origin-when-cross-origin always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://challenges.cloudflare.com https://script.google.com https://script.googleusercontent.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;

location = /nginx-health {
  access_log off;
  default_type text/plain;
  return 200 "ok";
}

location ~ /\. {
  deny all;
  return 404;
}

location = / {
  expires -1;
  try_files /promotion/index.html =404;
}

location = /uu-dai-pt {
  expires -1;
  try_files /uu-dai-pt/index.html =404;
}

location ~* \.(png|jpg|webp|css|js)$ {
  expires 7d;
  try_files $uri =404;
}

location / {
  return 302 /;
}
