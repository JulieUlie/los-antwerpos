// The first address, los-antwerpos.julietous.workers.dev: everything goes on to losantwerpos.
export default { fetch(request) { const url = new URL(request.url); url.hostname = "losantwerpos.julietous.workers.dev"; return Response.redirect(url.href, 301); } };
