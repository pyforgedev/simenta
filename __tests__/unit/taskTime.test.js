const moment = require('moment');
const taskTime = require('../../utils/taskTime');

describe('taskTime Utility', () => {
  describe('taskTime()', () => {
    it('should return task with "Tidak ada deadline" when task has no deadline', () => {
      const task = {};
      taskTime(task);
      expect(task.timeLeft).toBe('Tidak ada deadline');
    });

    it('should return "Deadline tidak valid" when deadline is invalid', () => {
      const task = { deadline: 'invalid-date' };
      taskTime(task);
      expect(task.timeLeft).toBe('Deadline tidak valid');
    });

    it('should calculate time remaining for future deadline (hours)', () => {
      const futureDeadline = moment().add(3, 'hours').toISOString();
      const task = { deadline: futureDeadline };
      taskTime(task);
      expect(task.timeLeft).toContain('tersisa');
    });

    it('should calculate time remaining for future deadline (days)', () => {
      const futureDeadline = moment().add(2, 'days').toISOString();
      const task = { deadline: futureDeadline };
      taskTime(task);
      expect(task.timeLeft).toContain('tersisa');
    });

    it('should calculate late time for past deadline (minutes)', () => {
      const pastDeadline = moment().subtract(30, 'minutes').toISOString();
      const task = { deadline: pastDeadline };
      taskTime(task);
      expect(task.timeLeft).toContain('Terlambat');
      expect(task.timeLeft).toContain('text-danger');
    });

    it('should calculate late time for past deadline (hours)', () => {
      const pastDeadline = moment().subtract(3, 'hours').toISOString();
      const task = { deadline: pastDeadline };
      taskTime(task);
      expect(task.timeLeft).toContain('Terlambat');
      expect(task.timeLeft).toContain('text-danger');
    });

    it('should calculate late time for past deadline (days)', () => {
      const pastDeadline = moment().subtract(2, 'days').toISOString();
      const task = { deadline: pastDeadline };
      taskTime(task);
      expect(task.timeLeft).toContain('Terlambat');
      expect(task.timeLeft).toContain('text-danger');
    });

    it('should handle deadline exactly 1 day late', () => {
      const pastDeadline = moment().subtract(1, 'day').toISOString();
      const task = { deadline: pastDeadline };
      taskTime(task);
      expect(task.timeLeft).toContain('Terlambat');
    });

    it('should handle deadline exactly 1 hour late', () => {
      const pastDeadline = moment().subtract(1, 'hour').toISOString();
      const task = { deadline: pastDeadline };
      taskTime(task);
      expect(task.timeLeft).toContain('Terlambat');
    });
  });
});
