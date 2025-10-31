from flask import Flask, request, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_marshmallow import Marshmallow
import os

# Initialize Flask app
app = Flask(__name__)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'students.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize database
db = SQLAlchemy(app)
# Initialize Marshmallow
ma = Marshmallow(app)

# Student Model
class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    course = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Integer, nullable=False)

    def __init__(self, name, course, age):
        self.name = name
        self.course = course
        self.age = age

# Student Schema
class StudentSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = Student
        load_instance = True

# Initialize schema
student_schema = StudentSchema()
students_schema = StudentSchema(many=True)

# Create the database and tables
with app.app_context():
    db.create_all()

# Frontend route
@app.route('/')
def index():
    return render_template('index.html')

# REST API endpoints

# Create a new student
@app.route('/student', methods=['POST'])
def add_student():
    try:
        name = request.json['name']
        course = request.json['course']
        age = request.json['age']

        new_student = Student(name=name, course=course, age=age)
        db.session.add(new_student)
        db.session.commit()

        return student_schema.jsonify(new_student)
    except Exception as e:
        return jsonify({"error": str(e)}), 400

# Get all students
@app.route('/student', methods=['GET'])
def get_students():
    students = Student.query.all()
    return students_schema.jsonify(students)

# Get a specific student
@app.route('/student/<id>', methods=['GET'])
def get_student(id):
    student = Student.query.get(id)
    if student:
        return student_schema.jsonify(student)
    return jsonify({"message": "Student not found"}), 404

# Update a student
@app.route('/student/<id>', methods=['PUT'])
def update_student(id):
    student = Student.query.get(id)
    if not student:
        return jsonify({"message": "Student not found"}), 404

    try:
        student.name = request.json.get('name', student.name)
        student.course = request.json.get('course', student.course)
        student.age = request.json.get('age', student.age)

        db.session.commit()
        return student_schema.jsonify(student)
    except Exception as e:
        return jsonify({"error": str(e)}), 400

# Delete a student
@app.route('/student/<id>', methods=['DELETE'])
def delete_student(id):
    student = Student.query.get(id)
    if not student:
        return jsonify({"message": "Student not found"}), 404

    db.session.delete(student)
    db.session.commit()
    return jsonify({"message": "Student deleted successfully"})

if __name__ == '__main__':
    app.run(debug=True)