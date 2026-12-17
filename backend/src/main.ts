import 'dotenv/config';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ApiController, AuthGuard, Database } from './api';
@Module({imports:[JwtModule.register({secret:process.env.JWT_SECRET,signOptions:{expiresIn:'1d'}})],controllers:[ApiController],providers:[Database,AuthGuard]})
class AppModule {}
async function bootstrap(){
 if(!process.env.JWT_SECRET || process.env.JWT_SECRET.length<24) throw new Error('Configure JWT_SECRET');
 const app=await NestFactory.create(AppModule);
 const origins = (process.env.WEB_ORIGIN || 'http://localhost:8081')
   .split(',').map(origin => origin.trim()).filter(Boolean);
 app.enableCors({origin: origins});
 await app.listen(Number(process.env.PORT||3000),'0.0.0.0');
}
bootstrap();
