import { Controller, Get, Post, Body, Req, Param, Injectable, CanActivate, ExecutionContext, UnauthorizedException, BadRequestException, NotFoundException, UseGuards, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
@Injectable() export class Database extends PrismaClient {}
@Injectable() export class AuthGuard implements CanActivate {
 constructor(private jwt:JwtService){}
 async canActivate(ctx:ExecutionContext){const req=ctx.switchToHttp().getRequest();try{const h=req.headers.authorization;if(!h?.startsWith('Bearer '))throw Error();req.user=await this.jwt.verifyAsync(h.slice(7));return true;}catch{throw new UnauthorizedException();}}
}
function str(v:unknown){if(typeof v!=='string'||!v.trim()||v.length>200)throw new BadRequestException('Texto inválido');return v.trim();}
function num(v:unknown,min:number,max:number,integer=false){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw new BadRequestException('Número inválido');return v;}
@Controller('api') export class ApiController {
 constructor(private db:Database,private jwt:JwtService){}
 @Post('register') async register(@Body() b:any){const email=str(b.email).toLowerCase();const password=str(b.password);if(!/^\S+@\S+\.\S+$/.test(email)||password.length<8||Buffer.byteLength(password)>72)throw new BadRequestException('Email ou senha inválidos');if(await this.db.user.findUnique({where:{email}}))throw new ConflictException('Email já cadastrado');const u=await this.db.user.create({data:{email,name:str(b.name),password:await bcrypt.hash(password,12)}});return {token:await this.jwt.signAsync({sub:u.id})};}
 @Post('login') async login(@Body() b:any){const u=await this.db.user.findUnique({where:{email:str(b.email).toLowerCase()}});if(!u||!await bcrypt.compare(str(b.password),u.password))throw new UnauthorizedException('Credenciais inválidas');return {token:await this.jwt.signAsync({sub:u.id})};}
 @Get('me') @UseGuards(AuthGuard) me(@Req() r:any){return this.db.user.findUnique({where:{id:r.user.sub},select:{name:true,email:true,profile:true}});}
 @Post('profile') @UseGuards(AuthGuard) profile(@Req() r:any,@Body() b:any){const data={heightCm:num(b.heightCm,80,250),age:num(b.age,18,100,true),goal:str(b.goal),experience:str(b.experience),frequency:num(b.frequency,1,7,true),healthStatus:b.healthStatus===undefined?undefined: str(b.healthStatus),examStatus:b.examStatus===undefined?undefined:str(b.examStatus)};return this.db.userProfile.upsert({where:{userId:r.user.sub},update:data,create:{...data,userId:r.user.sub}});}
 @Post('recommendations') @UseGuards(AuthGuard) async recommend(@Req() r:any){
 const userId=r.user.sub;const p=await this.db.userProfile.findUnique({where:{userId}});
 if(!p||p.healthStatus!=='Não')throw new BadRequestException('Complete a avaliação inicial. Se houver sintomas ou limitações, procure orientação profissional.');
 if(await this.db.workout.findFirst({where:{userId,name:{startsWith:'RepUp • '}}}))throw new ConflictException('Você já possui fichas recomendadas.');
 const exercises=await this.db.exercise.findMany();if(!exercises.length)throw new BadRequestException('Biblioteca de exercícios vazia');
 const groups=p.frequency<=3?[['Peito','Costas','Pernas','Ombros']]:[['Peito','Ombros','Tríceps'],['Costas','Bíceps'],['Pernas']];
 const beginner=/iniciante/i.test(p.experience);const strength=/força|forca/i.test(p.goal);
 return this.db.$transaction(groups.map((muscles,i)=>this.db.workout.create({data:{userId,name:'RepUp • '+(groups.length===1?'Corpo inteiro':['Push','Pull','Legs'][i]),items:{create:exercises.filter(e=>muscles.includes(e.muscle)).slice(0,6).map(e=>({exerciseId:e.id,sets:beginner?2:3,reps:strength&&!beginner?6:10,restSeconds:strength?120:90}))}}})));
 }
 @Get('exercises') @UseGuards(AuthGuard) exercises(){return this.db.exercise.findMany({orderBy:{name:'asc'}});}
 @Get('workouts') @UseGuards(AuthGuard) workouts(@Req() r:any){return this.db.workout.findMany({where:{userId:r.user.sub},include:{items:{include:{exercise:true}}}});}
 @Post('workouts') @UseGuards(AuthGuard) async workout(@Req() r:any,@Body() b:any){if(!Array.isArray(b.items)||!b.items.length||b.items.length>30)throw new BadRequestException('Selecione exercícios');const items=b.items.map((x:any)=>({exerciseId:str(x.exerciseId),sets:num(x.sets,1,20,true),reps:num(x.reps,1,100,true),restSeconds:num(x.restSeconds,0,600,true)}));return this.db.workout.create({data:{name:str(b.name),userId:r.user.sub,items:{create:items}}});}
 @Get('sessions') @UseGuards(AuthGuard) sessions(@Req() r:any){return this.db.workoutSession.findMany({where:{userId:r.user.sub},include:{sets:true,workout:true},orderBy:{startedAt:'desc'}});}
 @Post('sessions') @UseGuards(AuthGuard) async session(@Req() r:any,@Body() b:any){const workout=await this.db.workout.findFirst({where:{id:str(b.workoutId),userId:r.user.sub}});if(!workout)throw new NotFoundException();return this.db.workoutSession.create({data:{workoutId:workout.id,userId:r.user.sub}});}
 @Post('sessions/:id/sets') @UseGuards(AuthGuard) async set(@Req() r:any,@Param('id') id:string,@Body() b:any){const s=await this.db.workoutSession.findFirst({where:{id,userId:r.user.sub,endedAt:null},include:{workout:{include:{items:true}}}});if(!s)throw new NotFoundException();const exerciseId=str(b.exerciseId);if(!s.workout.items.some(x=>x.exerciseId===exerciseId))throw new BadRequestException('Exercício fora da ficha');return this.db.exerciseSet.create({data:{sessionId:id,exerciseId,reps:num(b.reps,1,100,true),loadKg:num(b.loadKg,0,1000)}});}
 @Post('sessions/:id/finish') @UseGuards(AuthGuard) async finish(@Req() r:any,@Param('id') id:string){const result=await this.db.workoutSession.updateMany({where:{id,userId:r.user.sub,endedAt:null},data:{endedAt:new Date()}});if(!result.count)throw new NotFoundException();return {ok:true};}
 @Get('measurements') @UseGuards(AuthGuard) measurements(@Req() r:any){return this.db.bodyMeasurement.findMany({where:{userId:r.user.sub},orderBy:{createdAt:'desc'}});}
 @Post('measurements') @UseGuards(AuthGuard) measurement(@Req() r:any,@Body() b:any){return this.db.bodyMeasurement.create({data:{userId:r.user.sub,weightKg:num(b.weightKg,25,400),bodyFat:b.bodyFat==null?undefined:num(b.bodyFat,2,75),waistCm:b.waistCm==null?undefined:num(b.waistCm,30,250)}});}
}
