import { Controller, Get, Res, Req } from '@nestjs/common';
import { Request, Response } from 'express';
import { join } from 'path';

@Controller()
export class AppController {
  @Get('*')
  serveFrontend(@Req() req: Request, @Res() res: Response) {
    // Pass through API requests (shouldn't reach here but just in case)
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ message: 'Not found' });
      return;
    }
    const frontendPath = join(
      __dirname,
      '..',
      '..',
      'frontend',
      'dist',
      'index.html',
    );
    res.sendFile(frontendPath);
  }
}
