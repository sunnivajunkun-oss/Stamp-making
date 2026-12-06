/* Xiaohongshu miniTool compliant album saving adapter */
(function () {
  'use strict';
  function api() {
    return window.xhs && window.xhs.miniTool ? window.xhs.miniTool : null;
  }
  function detail(error) {
    if (!error) return '未知错误';
    return (error.errMsg || error.message || String(error)) + (error.errCode !== undefined ? '（错误码 ' + error.errCode + '）' : '');
  }
  function available() {
    var tool = api();
    return Boolean(tool && typeof tool.saveImageToPhotosAlbum === 'function');
  }
  async function prepare(data, size) {
    var tool = api();
    if (!tool || typeof tool.saveImageToPhotosAlbum !== 'function') {
      return {
        filePath: data,
        route: '预览模式（未注入端能力）',
        version: 'Preview',
        canSave: false
      };
    }
    if (size > 100 * 1024 && typeof tool.writeTempFile === 'function') {
      var res = await tool.writeTempFile({ data: data });
      if (res && res.filePath) {
        return {
          filePath: res.filePath,
          route: 'writeTempFile 临时文件',
          version: 'xhs.miniTool',
          canSave: true
        };
      }
    }
    return {
      filePath: data,
      route: 'dataURL 直传',
      version: 'xhs.miniTool',
      canSave: true
    };
  }
  async function save(prepared) {
    if (!prepared || !prepared.filePath) {
      throw new Error('请先生成图片');
    }
    var tool = api();
    if (!tool || typeof tool.saveImageToPhotosAlbum !== 'function') {
      throw new Error('当前环境未注入小红书端能力，请长按或右键上方预览图保存');
    }
    return await tool.saveImageToPhotosAlbum({
      filePath: prepared.filePath
    });
  }
  window.StampAlbum = {
    prepare: prepare,
    save: save,
    detail: detail,
    available: available
  };
})();
