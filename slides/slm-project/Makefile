# The deck is slm-project.html (reveal.js and MathJax vendored in vendor/): open it
# in a browser, S for the speaker view. The PDF is its print view (?print-pdf),
# every animation in its final state, printed by tools/pdf.mjs with puppeteer-core
# driving the system Chromium (plain `chromium --print-to-pdf` sometimes prints
# before reveal.js has laid out its print pages).
CHROME=$(shell command -v chromium-browser chromium google-chrome | head -1)

all:

# Live-reload dev server for editing the decks and mockups: keep
# http://localhost:3000/<deck>.html open in a browser; the tab
# refreshes itself on every file change. S toggles the speaker view.
serve: node_modules
	npx browser-sync start --server --directory --port 3000 --no-open --files "*.html, media/**, themes/**, vendor/**"

pdf: slm-project.pdf

node_modules: package.json
	npm install --no-fund --no-audit
	touch $@

slm-project.pdf: slm-project.html tools/pdf.mjs node_modules $(wildcard themes/*.css themes/*.js themes/*.svg)
	CHROME=$(CHROME) node tools/pdf.mjs slm-project.html $@

.PHONY: all pdf www push serve zip clean

# Everything the deck needs to run in a browser, online (push) or offline (zip)
DECK_FILES=slm-project.html index.html follower.html media/tour.cast $(wildcard themes/*.css themes/*.js themes/*.svg) vendor/asciinema/asciinema-player.min.js vendor/asciinema/asciinema-player.css vendor/reveal/reveal.css vendor/reveal/reveal.js vendor/reveal/notes.js vendor/mathjax/tex-svg-full.js vendor/qrcode.min.js

push: $(DECK_FILES)
	rsync -avzR $^ mlacage@srv-sophia.inria.fr:/net/servers/www-sop/members/Mathieu.Lacage/slides/slm-project

# Copy the deck into the Hugo static dir, served at /slides/slm-project/ (CI: slides Makefile)
www: $(DECK_FILES)
	rm -rf ../../static/slides/slm-project && mkdir -p ../../static/slides/slm-project
	cp --parents $^ ../../static/slides/slm-project/

# The same files, to unzip and open index.html without a server
zip: slm-project.zip

slm-project.zip: $(DECK_FILES)
	rm -rf $@ zip.tmp && mkdir -p zip.tmp/slm-project
	cp --parents $^ zip.tmp/slm-project
	cd zip.tmp && zip -qr ../$@ slm-project
	rm -rf zip.tmp

clean:
	rm -f slm-project.pdf slm-project.zip 2>/dev/null
