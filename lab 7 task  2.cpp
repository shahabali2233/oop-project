#include<iostream>
using namespace std;
class person{
	public:
	string name;
	int age;
	person(string n,int a){
		name=n;
		age=a;
	}
	void personinfo(){
		cout<<"person nsme is "<<name<<endl;
		cout<<"person age is "<<age<<endl;
	}
};
class student:public person{
	public:
		int rollno;
		student(string n,int a,int rn):person(n,a){
			int rollno=rn;
		}
		void studentinfo(){
			cout<<"student name is "<<name<<endl;
			cout<<"student age is "<<age<<endl;
			cout<<"student roll number is "<<rollno<<endl;
		}
};
class GraduateStudent:public student{
	public:
		string thesis_topic ;
		GraduateStudent(string n,int a,int rn,string tt):student(n,a,rn){
			thesis_topic=tt;
		}
		void Gstudentinfo(){
			cout<<"graduate student name is "<<name<<endl;
			cout<<"graduate student age "<<age<<endl;
			cout<<"graduate roll no is "<<rollno<<endl;
			cout<<"thesis topic is "<<thesis_topic<<endl;
		}
};
class teacher:public person{
	public:
		teacher(string n,int a):person(n,a){
		}
		void teacherinfo(){
			personinfo();
		}
};
int main(){
	GraduateStudent g("shahab Ali",19,10016,"Inheretanc");
	g.Gstudentinfo();
	teacher t("Ali Khan",30);
	t.teacherinfo();
	
}
