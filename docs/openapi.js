// Spesifikasi OpenAPI. Satu baris op() = satu endpoint.
const paths = {};

const sample = (value) => {
  if (typeof value === 'number') return { type: Number.isInteger(value) ? 'integer' : 'number', example: value };
  if (typeof value === 'boolean') return { type: 'boolean', example: value };
  return { type: 'string', example: value };
};

function op(method, path, tag, summary, { body, query = [], open = false, success = 200 } = {}) {
  const inPath = [...path.matchAll(/{(\w+)}/g)].map((m) => ({
    in: 'path', name: m[1], required: true, schema: { type: 'integer' },
  }));
  const inQuery = query.map((name) => ({
    in: 'query',
    name: name.replace('?', ''),
    required: !name.endsWith('?'),
    schema: { type: name.startsWith('q') ? 'string' : 'integer' },
  }));
  const responses = { [success]: { description: 'Berhasil' } };
  if (!open) {
    responses[401] = { description: 'Token tidak valid' };
    responses[403] = { description: 'Tidak punya hak akses' };
  }
  if (inPath.length) responses[404] = { description: 'Data tidak ditemukan' };
  if (body) responses[422] = { description: 'Validasi gagal' };
  if (method === 'delete' || method === 'post' || method === 'put') {
    responses[409] = { description: 'Data bentrok atau masih dipakai' };
  }

  paths[path] = paths[path] || {};
  paths[path][method] = {
    tags: [tag],
    summary,
    parameters: [...inPath, ...inQuery],
    responses,
    ...(open && { security: [] }),
    ...(body && {
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: Object.fromEntries(Object.entries(body).map(([k, v]) => [k, sample(v)])),
            },
          },
        },
      },
    }),
  };
}

const account = { name: 'Budi', email: 'budi@contoh.test', password: 'password123' };
const refresh = { refreshToken: 'isi-refresh-token' };
const semester = { academicYear: '2026/2027', term: 'Ganjil', isActive: true };
const student = { nis: '3003', name: 'Cici', classId: 1, semesterId: 1 };
const scores = { tugas: 85, uts: 70, uas: 90 };

op('post', '/auth/register/guru', 'Auth', 'Registrasi guru', { body: { ...account, nip: '19800101' }, open: true, success: 201 });
op('post', '/auth/register/siswa', 'Auth', 'Registrasi siswa', { body: { ...account, nis: '2002', classId: 1 }, open: true, success: 201 });
op('get', '/auth/classes', 'Auth', 'Daftar kelas untuk registrasi', { open: true });
op('post', '/auth/login', 'Auth', 'Login', { body: { email: 'guru@contoh.test', password: 'password123' }, open: true });
op('post', '/auth/refresh', 'Auth', 'Perbarui token', { body: refresh, open: true });
op('post', '/auth/logout', 'Auth', 'Logout', { body: refresh });
op('get', '/auth/me', 'Auth', 'Profil pengguna');

op('get', '/semesters', 'Semester', 'Daftar semester');
op('post', '/semesters', 'Semester', 'Tambah semester (guru)', { body: semester, success: 201 });
op('put', '/semesters/{id}', 'Semester', 'Ubah semester (guru)', { body: semester });
op('delete', '/semesters/{id}', 'Semester', 'Hapus semester (guru)');

op('get', '/classes', 'Kelas', 'Daftar kelas');
op('post', '/classes', 'Kelas', 'Tambah kelas (guru)', { body: { name: 'X IPA 2' }, success: 201 });
op('put', '/classes/{id}', 'Kelas', 'Ubah kelas (guru)', { body: { name: 'X IPA 3' } });
op('delete', '/classes/{id}', 'Kelas', 'Hapus kelas (guru)');
op('get', '/classes/{id}/subjects', 'Kelas', 'Mapel di kelas (guru)', { query: ['semesterId'] });
op('post', '/classes/{id}/subjects', 'Kelas', 'Tambah mapel ke kelas (guru)', { body: { subjectId: 1, semesterId: 1 }, success: 201 });
op('delete', '/classes/{id}/subjects/{subjectId}', 'Kelas', 'Lepas mapel dari kelas (guru)', { query: ['semesterId'] });

op('get', '/subjects', 'Mata Pelajaran', 'Daftar dan cari mapel (guru)', { query: ['q?'] });
op('get', '/subjects/{id}', 'Mata Pelajaran', 'Detail mapel (guru)');
op('post', '/subjects', 'Mata Pelajaran', 'Tambah mapel (guru)', { body: { name: 'Fisika' }, success: 201 });
op('put', '/subjects/{id}', 'Mata Pelajaran', 'Ubah mapel (guru)', { body: { name: 'Kimia' } });
op('delete', '/subjects/{id}', 'Mata Pelajaran', 'Hapus mapel (guru)');

op('get', '/students', 'Siswa', 'Daftar dan cari siswa (guru)', { query: ['q?', 'classId?', 'semesterId?'] });
op('get', '/students/{id}', 'Siswa', 'Detail siswa (guru)');
op('post', '/students', 'Siswa', 'Tambah siswa (guru)', { body: student, success: 201 });
op('put', '/students/{id}', 'Siswa', 'Ubah siswa atau pindah kelas (guru)', { body: student });
op('delete', '/students/{id}', 'Siswa', 'Hapus siswa (guru)');
op('get', '/students/{id}/grades', 'Nilai', 'Mapel dan nilai seorang siswa (guru)', { query: ['classId', 'semesterId'] });

op('get', '/grades', 'Nilai', 'Daftar nilai (guru)', { query: ['studentId?', 'subjectId?', 'semesterId?'] });
op('get', '/grades/{id}', 'Nilai', 'Detail nilai (guru)');
op('post', '/grades', 'Nilai', 'Input nilai (guru)', { body: { studentId: 1, subjectId: 2, semesterId: 1, ...scores }, success: 201 });
op('put', '/grades/{id}', 'Nilai', 'Ubah nilai (guru)', { body: scores });
op('delete', '/grades/{id}', 'Nilai', 'Hapus nilai (guru)');
op('get', '/config/grade-weights', 'Nilai', 'Bobot nilai (guru)');
op('get', '/me/report', 'Laporan', 'Nilai akhir milik sendiri (siswa)', { query: ['classId', 'semesterId'] });
op('post', '/chatbot', 'Chatbot', 'Tanya chatbot AI', { body: { message: 'Berapa nilai Matematika saya?' } });

// ----- Skema response -----
const str = { type: 'string' };
const int = { type: 'integer' };
const num = { type: 'number' };
const bool = { type: 'boolean' };
const date = { type: 'string', format: 'date-time' };
const obj = (properties) => ({ type: 'object', properties });
const list = (items) => ({ type: 'array', items });
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const data = (schema) => obj({ data: schema });
const nullable = (schema) => ({ ...schema, nullable: true });

const stamps = { createdAt: date, updatedAt: date };
const userFields = { id: int, name: str, email: str, role: { type: 'string', enum: ['guru', 'siswa'] } };

const schemas = {
  Message: obj({ message: str }),
  ValidationError: obj({ message: str, errors: { type: 'object', additionalProperties: str } }),
  User: obj(userFields),
  Ref: obj({ id: int, name: str }),
  Semester: obj({ id: int, academicYear: str, term: { type: 'string', enum: ['Ganjil', 'Genap'] }, isActive: bool, ...stamps }),
  Class: obj({ id: int, name: str, ...stamps }),
  Subject: obj({ id: int, name: str, ...stamps }),
  ClassSubject: obj({ id: int, classId: int, subjectId: int, semesterId: int, ...stamps }),
  Student: obj({
    id: int,
    userId: nullable(int),
    nis: str,
    name: str,
    ...stamps,
    enrollments: list(obj({ semesterId: int, classId: int, class: ref('Ref') })),
  }),
  Grade: obj({ id: int, studentId: int, subjectId: int, semesterId: int, tugas: num, uts: num, uas: num, finalScore: num }),
  Tokens: obj({ accessToken: str, refreshToken: str }),
};

const message = ref('Message');
const registered = obj({ message: str, data: ref('User') });

const success = {
  'post /auth/register/guru': registered,
  'post /auth/register/siswa': registered,
  'get /auth/classes': data(list(ref('Ref'))),
  'post /auth/login': obj({ accessToken: str, refreshToken: str, user: ref('User') }),
  'post /auth/refresh': ref('Tokens'),
  'post /auth/logout': message,
  'get /auth/me': data(obj({
    ...userFields,
    teacher: nullable(obj({ nip: str })),
    student: nullable(obj({ id: int, nis: str })),
  })),
  'get /classes/{id}/subjects': data(list(ref('Ref'))),
  'post /classes/{id}/subjects': data(ref('ClassSubject')),
  'delete /classes/{id}/subjects/{subjectId}': message,
  'get /students/{id}/grades': data(list(obj({ subject: ref('Ref'), grade: nullable(obj(schemas.Grade.properties)) }))),
  'get /config/grade-weights': data(obj({ tugas: num, uts: num, uas: num })),
  'get /me/report': data(obj({
    student: obj({ nis: str, name: str }),
    class: ref('Ref'),
    semester: obj({ id: int, academicYear: str, term: str }),
    subjects: list(obj({ name: str, finalScore: nullable(num) })),
  })),
  'post /chatbot': obj({ reply: str }),
};

// Pola yang sama untuk semua resource CRUD
const resources = { semesters: 'Semester', classes: 'Class', subjects: 'Subject', students: 'Student', grades: 'Grade' };
for (const [name, model] of Object.entries(resources)) {
  success[`get /${name}`] = data(list(ref(model)));
  success[`get /${name}/{id}`] = data(ref(model));
  success[`post /${name}`] = data(ref(model));
  success[`put /${name}/{id}`] = data(ref(model));
  success[`delete /${name}/{id}`] = message;
}

const json = (schema) => ({ 'application/json': { schema } });

for (const [path, methods] of Object.entries(paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    for (const [code, response] of Object.entries(operation.responses)) {
      const schema = code < 300 ? success[`${method} ${path}`] : ref(code === '422' ? 'ValidationError' : 'Message');
      if (schema) response.content = json(schema);
    }
  }
}

// Error khusus chatbot
for (const [code, description] of [[429, 'Batas pemakaian tercapai'], [502, 'Layanan AI bermasalah'], [503, 'Chatbot belum dikonfigurasi']]) {
  paths['/chatbot'].post.responses[code] = { description, content: json(message) };
}

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'API Nilai Raport',
    version: '1.0.0',
    description: 'Login, salin accessToken, lalu klik Authorize.',
  },
  servers: [{ url: '/api/v1' }],
  components: { schemas, securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  security: [{ bearerAuth: [] }],
  paths,
};
