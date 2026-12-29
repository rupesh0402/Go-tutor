const lessons = [
  {
    id: 'hello',
    name: '01 · Hello, Go!',
    task: 'Print exactly Hello, Go! with fmt.Println.',
    hints: [
      'Which package handles formatted printing?',
      'Call fmt.Println with a quoted string inside main.',
    ],
  },
  {
    id: 'add',
    name: '02 · Functions',
    task: 'In package main, write func add(a, b int) int. Return the sum.',
    hints: ['What does the last int describe?', 'Return the expression a + b.'],
  },
  {
    id: 'count',
    name: '03 · Maps',
    task: 'Write func counts(words []string) map[string]int. Count each word.',
    hints: [
      'How will you handle a word you have never seen?',
      'Use make(map[string]int), range and increment each entry.',
    ],
  },
  {
    id: 'project',
    name: 'Project · HTTP health check',
    task: 'Write func health(w http.ResponseWriter, r *http.Request). GET returns 200 and ok, other methods 405.',
    hints: [
      'Which field holds the HTTP method?',
      'Use http.Error for unsupported methods and return immediately.',
    ],
  },
  {
    id: 'pair',
    name: 'Interview · Two sum (20 min)',
    task: 'Write func pair(nums []int, target int) (int,int). Return increasing distinct indices or (-1,-1). Aim for O(n).',
    hints: [
      'Which complement do you need?',
      'Look up target minus the current value before recording its index.',
    ],
  },
]
module.exports = lessons
