const { Op } = require('sequelize');
const { Subject } = require('../models');
const HttpError = require('../utils/httpError');
const input = require('../utils/input');

async function readName(body, currentId) {
  const name = input.text(body?.name, 'name', 100);
  const same = await Subject.findOne({ where: { name: { [Op.iLike]: input.like(name).slice(1, -1) } } });
  if (same && same.id !== currentId) throw new HttpError(409, 'Mata pelajaran sudah ada');
  return name;
}

exports.list = async (req, res) => {
  const where = req.query.q ? { name: { [Op.iLike]: input.like(req.query.q) } } : {};
  res.json({ data: await Subject.findAll({ where, order: [['name', 'ASC']] }) });
};

exports.detail = async (req, res) => {
  res.json({ data: await input.findOr404(Subject, req.params.id, 'Mata pelajaran') });
};

exports.create = async (req, res) => {
  const name = await readName(req.body);
  res.status(201).json({ data: await Subject.create({ name }) });
};

exports.update = async (req, res) => {
  const row = await input.findOr404(Subject, req.params.id, 'Mata pelajaran');
  res.json({ data: await row.update({ name: await readName(req.body, row.id) }) });
};

exports.remove = async (req, res) => {
  const row = await input.findOr404(Subject, req.params.id, 'Mata pelajaran');
  await row.destroy();
  res.json({ message: 'Mata pelajaran dihapus' });
};
