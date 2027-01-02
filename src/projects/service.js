module.exports = {
  id: 'service',
  title: 'Concurrent counter API',
  task: 'Separate an HTTP command from its internal API package. Build a concurrent counter.',
  sources: ['main.go', 'internal/api/handler.go'],
  test: 'api_test.go',
  files: {
    'main.go': `package main

import (
	"os"
	"log"
	"net/http"
	"time"

	"example.com/service/internal/api"
)

func main() {
	addr := "127.0.0.1:8090"
	if os.Getenv("COUNTER_CONTAINER") == "1" {
		addr = ":8090"
	}
	s := &http.Server{Addr: addr, Handler: api.Handler(), ReadHeaderTimeout: 5 * time.Second}
	log.Fatal(s.ListenAndServe())
}
`,
    'internal/api/handler.go': `package api

import "net/http"

func Handler() http.Handler { // TODO: keep state per handler and limit requests by method.
	return http.NotFoundHandler()
}
`,
    'api_test.go': `package main

import (
	"example.com/service/internal/api"
	"net/http"
	"net/http/httptest"
	"testing"
)

func request(h http.Handler, method, path string) *httptest.ResponseRecorder {
	w := httptest.NewRecorder()
	h.ServeHTTP(w, httptest.NewRequest(method, path, nil))
	return w
}
func TestAPI(t *testing.T) {
	h := api.Handler()
	if request(h, "POST", "/hits").Code != 204 {
		t.Fatal("POST /hits must increment and return 204")
	}
	if r := request(h, "GET", "/hits"); r.Code != 200 || r.Body.String() != "1" {
		t.Fatal("GET /hits should now return 1")
	}
}
`,
    'grader_test.go': `package main

import (
	"example.com/service/internal/api"
	"sync"
	"testing"
)

func TestConcurrency(t *testing.T) {
	h := api.Handler()
	if request(h, "DELETE", "/hits").Code != 405 || request(h, "GET", "/other").Code != 404 {
		t.Fatal("Distinguish unknown paths from unsupported methods")
	}
	var wg sync.WaitGroup
	for range 100 {
		wg.Add(1)
		go func() { defer wg.Done(); request(h, "POST", "/hits") }()
	}
	wg.Wait()
	if request(h, "GET", "/hits").Body.String() != "100" || request(api.Handler(), "GET", "/hits").Body.String() != "0" {
		t.Fatal("Synchronize increments and isolate handler instances")
	}
}
`,
    'PROJECT.md': `# Concurrent counter API

Keep the loopback command in main.go. Implement Handler in internal/api/handler.go. Each handler owns an independent counter starting at zero. POST /hits increments it and returns 204. GET /hits returns the decimal count with no newline. Return 405 for DELETE /hits and 404 for unknown paths.

Use go test ./... and go run . from the project root. In another terminal run curl -X POST http://127.0.0.1:8090/hits and curl http://127.0.0.1:8090/hits. Stop with Ctrl+C. The grader uses httptest and builds the command without opening a port.

## Deployment rehearsal

Run go vet ./... and go build -trimpath -o counter . before starting ./counter. On supported hosts run go test -race ./... . Stop the process before restarting. Explain how to drain requests during an upgrade.

## Review

- [ ] Why keep the command separate from the internal package?
- [ ] What protects increments and reads?
- [ ] What happens to the count across restarts or replicas?
- [ ] Which timeout protects header reads?

## Package a local release

From a host with Docker, run these in a trusted copy of this project. The tutor container does not mount the Docker socket. Stop the uncontainerized server first.

    docker build -t local-counter .
    docker run --rm --read-only --cap-drop ALL -p 127.0.0.1:8090:8090 local-counter

Repeat the two requests. Restart the container. Explain why the count reset and how you would persist it. Keep the published port bound to loopback.
`,
    Dockerfile: `FROM golang:1.27.5-bookworm@sha256:d545147393d9f53226bb60624f0f53a6173493c9d3eb456ec800e15b9152036e AS tools
WORKDIR /src
COPY go.mod main.go api_test.go ./
COPY internal/api/handler.go internal/api/
ENV CGO_ENABLED=0 GOWORK=off GOPROXY=off
RUN go test ./... && go build -trimpath -o /counter .
FROM scratch
COPY --from=tools /counter /counter
USER 65532:65532
ENV COUNTER_CONTAINER=1
ENTRYPOINT ["/counter"]
`,
  },
  solution: {
    'main.go': `package main

import (
	"os"
	"log"
	"net/http"
	"time"

	"example.com/service/internal/api"
)

func main() {
	addr := "127.0.0.1:8090"
	if os.Getenv("COUNTER_CONTAINER") == "1" {
		addr = ":8090"
	}
	s := &http.Server{Addr: addr, Handler: api.Handler(), ReadHeaderTimeout: 5 * time.Second}
	log.Fatal(s.ListenAndServe())
}
`,
    'internal/api/handler.go': `package api

import (
	"fmt"
	"net/http"
	"sync/atomic"
)

func Handler() http.Handler {
	var n atomic.Int64
	mux := http.NewServeMux()
	mux.HandleFunc("POST /hits", func(w http.ResponseWriter, r *http.Request) { n.Add(1); w.WriteHeader(204) })
	mux.HandleFunc("GET /hits", func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, n.Load()) })
	return mux
}
`,
  },
  assets: ['Dockerfile'],
}
