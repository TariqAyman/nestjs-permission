import { Controller, Get, Post, Put, Delete, UseGuards, Param } from '@nestjs/common';
import { 
  PermissionGuard, 
  RequirePermissions, 
  RequireRoles,
  RequireRoleOrPermission 
} from '../src';

@Controller('articles')
@UseGuards(PermissionGuard)
export class ArticleController {
  
  /**
   * Anyone can view articles (no permission required)
   */
  @Get()
  findAll() {
    return { articles: [] };
  }

  /**
   * Requires 'create-articles' permission
   */
  @Post()
  @RequirePermissions('create-articles')
  create() {
    return { message: 'Article created' };
  }

  /**
   * Requires 'view-articles' permission for specific guard
   */
  @Get(':id')
  @RequirePermissions('view-articles', 'api')
  findOne(@Param('id') id: string) {
    return { article: { id } };
  }

  /**
   * Requires ALL of the specified permissions
   */
  @Put(':id')
  @RequirePermissions(['edit-articles', 'access-editor'])
  update(@Param('id') id: string) {
    return { message: `Article ${id} updated` };
  }

  /**
   * Requires 'admin' role OR 'delete-articles' permission
   */
  @Delete(':id')
  @RequireRoleOrPermission(['admin', 'delete-articles'])
  delete(@Param('id') id: string) {
    return { message: `Article ${id} deleted` };
  }
}

@Controller('admin')
@RequireRoles('admin') // All methods require admin role
@UseGuards(PermissionGuard)
export class AdminController {
  
  @Get('users')
  getUsers() {
    return { users: [] };
  }

  @Get('stats')
  getStats() {
    return { stats: {} };
  }
}

@Controller('editor')
@RequirePermissions(['access-editor', 'view-content']) // All methods require these permissions
@UseGuards(PermissionGuard)
export class EditorController {
  
  @Get('dashboard')
  getDashboard() {
    return { dashboard: {} };
  }

  @Post('publish')
  @RequirePermissions('publish-content') // Additional permission on top of class-level
  publishContent() {
    return { message: 'Content published' };
  }
}
