// The honeypot feed moved to its own page. Keep any ?c=<campaign> filter.
location.replace('../../../honeypot/' + location.search + location.hash);
