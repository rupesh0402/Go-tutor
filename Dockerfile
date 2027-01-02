FROM golang:1.27.5-bookworm@sha256:d545147393d9f53226bb60624f0f53a6173493c9d3eb456ec800e15b9152036e AS tools
FROM codercom/code-server:4.151.0@sha256:b38b1610d4571f3d63ef45ee6382ec5737fc333224f3e2e5a10e53bcead028ea
COPY --from=tools /usr/local/go /usr/local/go
ENV PATH="/usr/local/go/bin:${PATH}"
USER root
# Go's race detector uses cgo on Linux. Reuse code-server's Node for the SQLite lab.
RUN apt-get update && apt-get install -y --no-install-recommends gcc libc6-dev \
    && rm -rf /var/lib/apt/lists/* \
    && ln -s /usr/lib/code-server/lib/node /usr/local/bin/node
RUN ln -s /usr/local/go/bin/go /usr/local/bin/go && ln -s /usr/local/go/bin/gofmt /usr/local/bin/gofmt
RUN mkdir -p /home/coder/practice /home/coder/state && mkdir -p /opt/coach && chown coder:coder /opt/coach /home/coder/practice /home/coder/state
COPY --chown=coder:coder package.json LICENSE README.md /opt/coach/localcoach.go-drill-coach/
COPY src/ /opt/coach/localcoach.go-drill-coach/src/
COPY scripts/practice.js /opt/coach/localcoach.go-drill-coach/scripts/
COPY scripts/start.sh /opt/start.sh
USER coder
ENV GO_TUTOR_BROWSER=1
RUN go build -o /home/coder/inspect /opt/coach/localcoach.go-drill-coach/src/inspect.go
WORKDIR /home/coder/practice
ENTRYPOINT ["sh", "/opt/start.sh"]
