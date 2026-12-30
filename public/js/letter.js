(function () {
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  window.loadLetter = function () {
    return fetch('/api/letter').then(function (r) {
      if (!r.ok) throw new Error('load failed');
      return r.json();
    });
  };


  function rich(parts) {
    var p = el('p');
    parts.forEach(function (part) {
      if (part.b) p.appendChild(el('b', '', part.t));
      else if (part.i) p.appendChild(el('i', '', part.t));
      else p.appendChild(document.createTextNode(part.t));
    });
    return p;
  }
  function heading(text) {
    var h = el('h3');
    h.appendChild(el('u', '', text));
    return h;
  }
  // **bold** markdown-lite, safely built with text nodes (no innerHTML)
  function mdBold(parent, text) {
    String(text || '').split(/\*\*([^*]+)\*\*/g).forEach(function (chunk, idx) {
      if (!chunk) return;
      if (idx % 2 === 1) parent.appendChild(el('b', '', chunk));
      else parent.appendChild(document.createTextNode(chunk));
    });
  }

  function header(d) {
    var header = el('div', 'letter-header');
    var htop = el('div', 'header-top');
    var logo = el('img', 'logo'); logo.src = 'assets/logo-adeeb.png'; logo.alt = '';
    htop.appendChild(logo);
    var brand = el('div', 'brand');
    brand.appendChild(el('div', 'adeeb', 'ADEEB'));
    var tech = el('div', 'tech');
    tech.appendChild(el('span', 'orange', 'TECHNOLOGY '));
    tech.appendChild(el('span', 'hub', 'HUB'));
    brand.appendChild(tech);
    brand.appendChild(el('div', 'tag', 'DIGITAL TECH EXPERT SOFTWARE HOUSE'));
    htop.appendChild(brand);
    var contact = el('div', 'contact');
    [['assets/icon-phone.png', d.phone || '+9230 92 333 121', 'https://wa.me/' + String(d.phone || '').replace(/[^0-9]/g, '')],
     ['assets/icon-email.png', d.email || 'info@AdeebTechHub.com', 'mailto:' + (d.email || 'info@AdeebTechHub.com')],
     ['assets/icon-web.png', d.website || 'www.AdeebTechHub.com', 'https://' + String(d.website || 'www.AdeebTechHub.com').replace(/^https?:\/\//, '')],
     ['assets/icon-location.png', d.address || 'Green Town Bahawalpur Pak.', d.mapLink || 'https://maps.app.goo.gl/crGNckYpvDn5Mxq68']].forEach(function (pair) {
      var row = el('div');
      var ic = el('img', 'ic'); ic.src = pair[0]; ic.alt = ''; row.appendChild(ic);
      var link = el('a', '', pair[1]); link.href = pair[2]; link.target = '_blank'; link.rel = 'noopener';
      row.appendChild(link);
      contact.appendChild(row);
    });
    htop.appendChild(contact);
    header.appendChild(htop);
    var hbar = el('img', 'header-bar'); hbar.src = 'assets/header-bar.png'; hbar.alt = '';
    header.appendChild(hbar);
    return header;
  }

  function metaRow(d) {
    var meta = el('div', 'meta-row');
    [['NTN:', d.ntn], ['Proprietor:', d.proprietor]].forEach(function (pair) {
      var s = el('span'); s.appendChild(el('b', '', pair[0] + ' '));
      s.appendChild(el('span', 'u', pair[1] || '')); meta.appendChild(s);
    });
    meta.appendChild(el('span', 'spacer'));
    [['Date:', d.letterDate], ['Ref.No:', d.refNo]].forEach(function (pair) {
      var s = el('span'); s.appendChild(el('b', '', pair[0] + ' '));
      s.appendChild(el('span', 'u', pair[1] || '')); meta.appendChild(s);
    });
    return meta;
  }

  function page(d, fill, plain) {
    var L = el('div', 'letter');
    if (!plain) L.appendChild(header(d));
    var C = el('div', 'letter-content' + (plain ? ' plain-content' : ''));
    if (!plain) C.appendChild(metaRow(d));
    fill(C);
    L.appendChild(C);
    if (plain) return L;
    var qrRow = el('div', 'qr-row');
    qrRow.appendChild(el('div', 'ref', 'Reference No. Verification.'));
    var qr = el('img'); qr.src = 'assets/qr-code.png'; qr.alt = '';
    qrRow.appendChild(qr);
    L.appendChild(qrRow);
    var footer = el('img', 'letter-footer'); footer.src = 'assets/footer-services.png'; footer.alt = '';
    L.appendChild(footer);
    return L;
  }

  window.renderLetter = function (d, mount) {
    mount.innerHTML = '';
    var p1 = page(d, function (C) {
      C.appendChild(el('div', 'title', d.letterTitle || 'EXPERIENCE LETTER'));
      var body = el('div', 'letter-body');
      body.appendChild(rich([
        { t: 'This is to certify that ' },
        { t: d.employeeName || '', b: true },
        { t: ' worked with ' },
        { t: d.company || '', b: true },
        { t: ' as a ' },
        { t: d.designation || '', b: true },
        { t: ' from ' },
        { t: d.joiningDate || '', b: true },
        { t: ' to ' },
        { t: d.endingDate || '', b: true },
        { t: ". During this period, the individual worked " + (d.workMode || 'Remote') + ", on a " + (d.employmentType || 'Full-time') + " basis, according to the company's requirements. Compensation was work-based or project-based rather than a fixed monthly salary, as mutually agreed upon." }
      ]));
      body.appendChild(rich([{ t: 'Responsibilities ' }, { t: d.responsibilities || '' }]));
      body.appendChild(rich([
        { t: 'Throughout his tenure, ' },
        { t: d.employeeName || '', b: true },
        { t: ' consistently demonstrated excellent technical skills, professionalism, dedication and commitment to his assigned responsibilities. His performance was highly valued by our team.' }
      ]));
      body.appendChild(rich([{ t: 'We sincerely appreciate his valuable contributions to our company and wish him continued success in his future professional endeavours.' }]));
      C.appendChild(body);
      var grid = el('div', 'accept-grid');
      var right = el('div', 'sign-right');
      var sig = el('div', 'signature', d.signatureText || '');
      sig.style.color = d.signatureColor || '#008000';
      right.appendChild(sig);
      var stamp = el('img', 'stamp'); stamp.src = 'assets/stamp.png'; stamp.alt = '';
      right.appendChild(stamp);
      right.appendChild(el('div', 'sign-line'));
      right.appendChild(el('div', 'nm', d.signatoryName || ''));
      right.appendChild(el('div', '', d.signatoryTitle || ''));
      right.appendChild(el('div', '', d.signatoryCompany || ''));
      right.appendChild(el('div', '', d.signatoryTagline || ''));
      grid.appendChild(right);
      C.appendChild(grid);
    });
    mount.appendChild(p1);
  };
})();
