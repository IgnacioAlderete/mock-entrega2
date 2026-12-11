import usersService from '../services/users.service.js';

class UsersController {
  async uploadDocument(req, res, next) {
    try {
      const updatedUser = await usersService.addDocument(
        req.params.id,
        req.file,
        req.body.type
      );
      res.status(201).json({ status: 'success', payload: updatedUser });
    } catch (error) {
      next(error);
    }
  }

  async getDocuments(req, res, next) {
    try {
      const documents = await usersService.getDocuments(req.params.id);
      res.status(200).json({ status: 'success', payload: documents });
    } catch (error) {
      next(error);
    }
  }

  async findAll(req, res, next) {
    try {
      const users = await usersService.findAll();
      res.json({ status: 'success', payload: users });
    } catch (error) {
      next(error);
    }
  }

  async findById(req, res, next) {
    try {
      const user = await usersService.findById(req.params.id);
      res.json({ status: 'success', payload: user });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const newUser = await usersService.create(req.body);
      res.status(201).json({ status: 'success', payload: newUser });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const updatedUser = await usersService.update(req.params.id, req.body);
      res.json({ status: 'success', payload: updatedUser });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await usersService.delete(req.params.id);
      res.json({ status: 'success', message: 'Usuario eliminado' });
    } catch (error) {
      next(error);
    }
  }
}

export default new UsersController();