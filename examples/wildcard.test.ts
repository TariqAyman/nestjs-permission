import { WildcardPermission } from '../src/utils/wildcard-permission.util';

describe('WildcardPermission', () => {
  describe('implies', () => {
    it('should handle exact matches', () => {
      const wildcard = new WildcardPermission();
      
      expect(wildcard.implies('view-articles', 'view-articles')).toBe(true);
      expect(wildcard.implies('edit-posts', 'view-articles')).toBe(false);
    });

    it('should handle wildcard permissions', () => {
      const wildcard = new WildcardPermission();
      
      // posts.* should grant posts.create, posts.edit, etc.
      expect(wildcard.implies('posts.*', 'posts.create')).toBe(true);
      expect(wildcard.implies('posts.*', 'posts.edit')).toBe(true);
      expect(wildcard.implies('posts.*', 'posts.delete')).toBe(true);
      expect(wildcard.implies('posts.*', 'articles.view')).toBe(false);
    });

    it('should handle subpart permissions', () => {
      const wildcard = new WildcardPermission();
      
      // posts.create,edit should grant posts.create and posts.edit
      expect(wildcard.implies('posts.create,edit', 'posts.create')).toBe(true);
      expect(wildcard.implies('posts.create,edit', 'posts.edit')).toBe(true);
      expect(wildcard.implies('posts.create,edit', 'posts.delete')).toBe(false);
    });

    it('should handle complex wildcard patterns', () => {
      const wildcard = new WildcardPermission();
      
      // *.view should grant any.view
      expect(wildcard.implies('*.view', 'posts.view')).toBe(true);
      expect(wildcard.implies('*.view', 'articles.view')).toBe(true);
      expect(wildcard.implies('*.view', 'posts.edit')).toBe(false);
    });
  });

  describe('static methods', () => {
    it('should check if user has permission', () => {
      const userPermissions = ['posts.*', 'articles.view,edit'];
      
      expect(WildcardPermission.userHasPermission(userPermissions, 'posts.create')).toBe(true);
      expect(WildcardPermission.userHasPermission(userPermissions, 'articles.view')).toBe(true);
      expect(WildcardPermission.userHasPermission(userPermissions, 'articles.delete')).toBe(false);
    });

    it('should check if user has any permission', () => {
      const userPermissions = ['posts.view,edit'];
      const requiredPermissions = ['posts.create', 'posts.edit'];
      
      expect(WildcardPermission.userHasAnyPermission(userPermissions, requiredPermissions)).toBe(true);
    });

    it('should check if user has all permissions', () => {
      const userPermissions = ['posts.*'];
      const requiredPermissions = ['posts.create', 'posts.edit'];
      
      expect(WildcardPermission.userHasAllPermissions(userPermissions, requiredPermissions)).toBe(true);
    });
  });

  describe('validatePermissionFormat', () => {
    it('should validate permission formats', () => {
      expect(WildcardPermission.validatePermissionFormat('posts.create')).toBe(true);
      expect(WildcardPermission.validatePermissionFormat('posts.*')).toBe(true);
      expect(WildcardPermission.validatePermissionFormat('posts.create,edit')).toBe(true);
      expect(WildcardPermission.validatePermissionFormat('posts.')).toBe(false); // empty part
      expect(WildcardPermission.validatePermissionFormat('posts.create,')).toBe(false); // empty subpart
    });
  });
});
