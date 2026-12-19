(function () {
  async function send(url, data) {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Something went wrong.');
    return j;
  }

  function hook(form, url, build) {
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      const btn = form.querySelector('button[type=submit]');
      if (btn) btn.disabled = true;
      try {
        const j = await send(url, build([...form.querySelectorAll('input,textarea,select')].map(i => i.value)));
        alert(j.message || 'Done!');
        form.reset();
        if (j.redirect) location.href = j.redirect;
      } catch (err) {
        alert(err.message);
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  // Contact: name, email, subject, message
  hook(document.querySelector('#contact form'), '/api/contact',
    v => ({ name: v[0], email: v[1], subject: v[2], message: v[3] }));

  // Booking: name, email, mobile, service, date, time, request
  hook(document.querySelector('#booking form'), '/api/booking',
    v => ({ name: v[0], email: v[1], mobile: v[2], service: v[3], date: v[4], time: v[5], request: v[6] }));

  // Subscriber (appears on most pages)
  hook(document.querySelector('#subscriber form'), '/api/subscribe', v => ({ email: v[0] }));

  // Login page: first form = sign up, second = sign in
  const loginForms = document.querySelectorAll('#login form');
  hook(loginForms[0], '/api/signup', v => ({ name: v[0], email: v[1], password: v[2], repeat: v[3] }));
  hook(loginForms[1], '/api/login', v => ({ email: v[0], password: v[1] }));
})();