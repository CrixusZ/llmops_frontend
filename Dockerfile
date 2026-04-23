# 使用官方 Node.js 作为基础镜像
FROM node:20 as builder

# 设置工作目录
WORKDIR /app/web

# 复制 package.json 和 yarn.lock 到工作目录
COPY package.json .
COPY yarn.lock .

# 使用yarn安装项目依赖
RUN yarn install

# 复制项目文件到工作目录
COPY . .

# 构建项目
RUN yarn build

# 二阶段使用 Nginx 部署 Vue 静态页面
FROM nginx:alpine as production
COPY --from=builder /app/web/dist /usr/share/nginx/html
COPY --from=builder /app/web/docker/nginx/nginx.conf /etc/nginx/conf.d/default.conf

# 设置目录权限为 755，确保 Nginx 可以访问目录
RUN find /usr/share/nginx/html -type d -exec chmod 755 {} \;

# 设置文件权限为 644，确保 Nginx 可以访问文件但不可执行
RUN find /usr/share/nginx/html -type f -exec chmod 644 {} \;

# 暴露端口
EXPOSE 3000

# 启动项目
CMD ["nginx", "-g", "daemon off;"]