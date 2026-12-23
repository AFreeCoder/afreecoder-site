import openNext from "./.open-next/worker.js";

export * from "./.open-next/worker.js";

// 主站没有 PHP 路由。扫描常带版本号或尾随空格，避免为这些请求渲染 Next.js 错误页。
const phpPath = /\.php[0-9]?(?:%20)*(?:\/|$)/i;

const worker = {
  fetch(request, env, ctx) {
    if (phpPath.test(new URL(request.url).pathname)) {
      return new Response(null, { status: 404 });
    }
    return openNext.fetch(request, env, ctx);
  },
};

export default worker;
