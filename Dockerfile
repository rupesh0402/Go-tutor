FROM golang:1.25-bookworm@sha256:3b4a11519ad929d1e1d261a12cff056f0c85b735253d7d861346b9c6f8b36437 AS tools
FROM codercom/code-server@sha256:b38b1610d4571f3d63ef45ee6382ec5737fc333224f3e2e5a10e53bcead028ea
COPY --from=tools /usr/local/go /usr/local/go
ENV PATH="/usr/local/go/bin:${PATH}"
USER root
# Go's race detector uses cgo on Linux. Reuse code-server's Node for the SQLite lab.
RUN apt-get update && apt-get install -y --no-install-recommends gcc libc6-dev \
    && rm -rf /var/lib/apt/lists/* \
    && ln -s /usr/lib/code-server/lib/node /usr/local/bin/node
RUN ln -s /usr/local/go/bin/go /usr/local/bin/go && ln -s /usr/local/go/bin/gofmt /usr/local/bin/gofmt
RUN mkdir -p /home/coder/practice /home/coder/state && mkdir -p /opt/coach && chown coder:coder /opt/coach /home/coder/practice /home/coder/state
COPY --chown=coder:coder package.json extension.js instructor.js instructor.svg checkpoint.js course.js lesson.js engine.js inspect.go LICENSE README.md /opt/coach/localcoach.go-drill-coach/
COPY projects/ /opt/coach/localcoach.go-drill-coach/projects/
COPY lessons/*.js /opt/coach/localcoach.go-drill-coach/lessons/
COPY start.sh /opt/start.sh
USER coder
ENV GO_TUTOR_BROWSER=1
RUN go build -o /home/coder/inspect /opt/coach/localcoach.go-drill-coach/inspect.go
WORKDIR /home/coder/practice
ENTRYPOINT ["sh", "/opt/start.sh"]
